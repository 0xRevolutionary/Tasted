---
name: memory-leak-hunt
description: Find and prove memory leaks in Comptaty and its native dependencies — RSS or heap that grows per request or per job in the Next.js server, the BullMQ worker, Prisma, ioredis, headless Chromium or a native addon. Covers the JS leak patterns (module-scope Maps and caches without eviction, listeners and timers never removed, closures holding requests, singletons recreated on HMR, unconsumed streams and fetch bodies, AbortSignal listeners, Prisma clients or Redis connections per request, BullMQ jobs kept forever, Chromium pages never closed), heap-snapshot diffing, --trace-gc, memlab and clinic, plus LeakSanitizer, Valgrind, heaptrack and bytehound for native leaks. Use when memory grows over time, the worker or app is OOM-killed, or a change adds caches, listeners, intervals, connections, queues, or long-lived objects.
---

# Memory-leak hunt

A leak is memory that stays **reachable** (JS) or **unfreed** (native) after the work that
needed it is done. Prove it with a trend under repeated identical work, then find the retainer.
Snapshots contain client data and secrets: keep them in the scratchpad, delete them after.

## 1. Read for the patterns first

```bash
cd comptaty
grep -rnE '^(const|let|var) \w+ = new (Map|Set|WeakMap)|^const \w+: \w+\[\] = \[\]' src/lib src/worker | grep -v test
grep -rnE 'setInterval|setTimeout\(' src | grep -v test
grep -rnE '\.on\(|\.once\(|addEventListener|\.subscribe\(' src | grep -v test
grep -rnE 'new (PrismaClient|Redis|Queue|Worker|QueueEvents|Pool)\b' src | grep -v test
grep -rnE 'globalThis|globalFor\w+' src | grep -v test
grep -rnE 'fetch\(' src | grep -v test          # every response body consumed or cancelled?
```

- [ ] **Module-scope collections** (rate-limit buckets, session/replay caches, memoised lookups,
      "seen" sets) need a bound or a TTL. Keyed by user/IP/token → unbounded by design.
- [ ] **Listeners**: every `.on()` in a per-request/per-job path has its `.off()`; Node warns
      at 11 listeners (`MaxListenersExceededWarning`) — treat that warning as a finding.
      `AbortSignal` listeners added per call to a long-lived signal leak the same way.
- [ ] **Timers**: `setInterval` cleared on shutdown (see `src/worker/index.ts` `sweeper`/`expirer`);
      `setTimeout` per request with a closure over the request is a retention for its duration.
- [ ] **Singletons**: Prisma, Redis, BullMQ `Queue` created once (`globalForQueue` in
      `src/lib/queue/mail.ts`). One per request = a connection and its buffers per request; in
      `next dev` HMR re-evaluates modules, so un-cached singletons multiply.
- [ ] **Closures and caches** holding a `Request`, a session, a Prisma transaction client or a
      large document beyond the request (e.g. pushed into an array "for later").
- [ ] **Streams and bodies**: a `fetch` response whose body is never read or `cancel()`ed
      (undici keeps the socket and buffers); a readable never consumed; a pipe without error
      handling that never closes.
- [ ] **Next.js**: `"use cache"` / `unstable_cache` keyed by per-user values grows the cache;
      React `cache()` is per request (fine); module-scope memo in a Server Component file is
      process-wide (not fine for per-user data — also a cross-tenant leak, see `security-bugs`).
- [ ] **BullMQ/Redis**: `removeOnComplete` / `removeOnFail` set on every queue, otherwise Redis
      holds every job forever; `QueueEvents` and workers closed on shutdown.
- [ ] **Chromium**: every `page` and `browserContext` closed in a `finally`; the browser
      restarted after N renders (Chromium leaks across long sessions).
- [ ] **Native**: external buffers without finalizers, addon objects never released.

## 2. Prove the trend

Run the same operation many times and watch **after GC**:

```bash
cd comptaty
# Worker or a script: expose GC and trace it
node --expose-gc --trace-gc --import tsx repro.ts 2>&1 | tail -50
# Inside repro.ts: loop N times; every 1000 iterations: global.gc(); log process.memoryUsage()
#   (heapUsed, external, arrayBuffers, rss). A leak is a steady slope after gc(), not a sawtooth.

# The app: production build, then load one endpoint
pnpm build && NODE_OPTIONS='--inspect' pnpm start
# drive it with autocannon/k6/a Playwright loop on a dev database, and watch RSS:
pidstat -r -p "$(pgrep -f 'next start' | head -1)" 5
```

Separate the buckets: `heapUsed` growing → JS objects; `external`/`arrayBuffers` growing →
Buffers and native-backed memory; only `rss` growing → native heap, fragmentation, or Chromium/
OCR children (check their PIDs separately).

## 3. Find the retainer (JS)

Three-snapshot technique: warm up → snapshot A → run N operations → snapshot B → run N more →
snapshot C. Objects allocated between A and B **and still alive in C** are the leak.

```bash
# Take snapshots without DevTools
node --heapsnapshot-signal=SIGUSR2 --import tsx repro.ts &   # kill -USR2 <pid> per snapshot
# or programmatically: require('node:v8').writeHeapSnapshot(path)
# or from Chrome DevTools: chrome://inspect → Memory → Heap snapshot → Comparison view
```

In the Comparison view sort by **# Delta** / **Size Delta**, open the growing constructor, and
read the **Retainers** chain up to a GC root — the first object in that chain that you own is
the bug (a Map, a listener array, a closure context). Tools that automate this: `memlab`
(`memlab find-leaks` on three snapshots), `clinic heapprofiler`, `--heap-prof` sampling.

## 4. Find the leak (native)

```bash
# LeakSanitizer (with or without ASan)
clang -fsanitize=leak -g ...                         ; ./prog
ASAN_OPTIONS=detect_leaks=1 ./asan-build input
# Valgrind
valgrind --leak-check=full --show-leak-kinds=definite,indirect --num-callers=30 ./prog input
# Heap profilers on an unmodified binary (works on node too)
heaptrack node app.mjs        ; heaptrack_print heaptrack.node.*.zst | head -80
bytehound / jemalloc profiling (MALLOC_CONF=prof:true,lg_prof_interval:30)
```

For Node with native addons, `heaptrack node …` shows which native frame allocates the growing
memory; V8's own allocations appear too — look for frames inside the addon or library.
"Definitely lost" in Valgrind is a leak; "still reachable" at exit is usually a global.

## 5. Report

Each leak: the retainer (`file:line` of the collection/listener/singleton), the growth rate
(bytes per request or job, measured), the trigger (who can drive it and how cheaply), the time
to OOM at production limits, and the fix (bound/TTL, `WeakMap`, remove listener, close in
`finally`, one singleton). Add a regression test when possible (e.g. listener count stays
constant after N calls; Map size bounded). Labels: see `memory-safety-audit` §6 — a leak a
signed-out visitor can drive to OOM is `blocker:bug`.
