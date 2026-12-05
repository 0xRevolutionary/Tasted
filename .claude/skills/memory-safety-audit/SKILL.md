---
name: memory-safety-audit
description: Orchestrate a memory-safety review of Comptaty or any code it runs — map every component that can corrupt, leak or exhaust memory (Node/V8 app and worker, native addons like @node-rs/argon2, Prisma engines, headless Chromium, the OCR container, image/PDF/ZIP parsers), route each to the right specialist skill (native-memory-bugs, node-memory-bugs, memory-leak-hunt, crash-triage, memory-fuzzing), run the sweeps and sanitizer/heap tooling, verify each finding with a reproducer, and report with the REVIEW.md labels. Use whenever asked to find buffer overflows, use-after-free, double free, out-of-bounds reads/writes, uninitialized memory, memory leaks, SEGV/SIGABRT crashes, OOM, heap exhaustion, stack overflow, or "memory bugs" in general.
---

# Memory-safety audit — the orchestrator

You **read, reproduce and report**. Do not patch code during an audit; propose the fix in the
finding. App commands run from `comptaty/`. Scratch files (core dumps, heap snapshots, fuzz
corpora, sanitizer builds) go in the session scratchpad, **never** in the repo.

> Heap snapshots, core dumps and crash corpora contain whatever was in memory: session tokens,
> `BETTER_AUTH_SECRET`-derived keys, CIN, RIB, ICE. Treat them like a database dump. Never
> upload them to an external service, issue tracker, OSS-Fuzz or a crash-reporting SaaS (rule 10,
> `RG-SOC-045`). Delete them when the finding is written.

## 1. Map the memory surface

Comptaty is TypeScript, so most code is memory-safe at the language level — but it **runs on and
calls into** memory-unsafe code, and memory can still be leaked, exhausted or disclosed from JS.

| Layer | Where | Typical bug class | Skill |
|---|---|---|---|
| Our TS/JS (app, `src/worker`) | `src/**` | `Buffer` info leaks, unbounded allocation (OOM DoS), recursion stack overflow, `RangeError` crashes, retained references | `node-memory-bugs`, `memory-leak-hunt` |
| Native addons (N-API / Rust / C++) | `node_modules/@node-rs/argon2`, any dep in `pnpm.onlyBuiltDependencies`, any `.node` file | BOF, UAF, lifetime bugs across the JS/native boundary, `unsafe` Rust | `native-memory-bugs` |
| Engines and runtimes | Node/V8, OpenSSL, llhttp, undici, Prisma engines (`@prisma/engines`) | known CVEs, panics, SEGV | `crash-triage`, dependency check (§3) |
| Parsers fed attacker files | headless Chromium (PDF/A-3B), OCR engine (Tesseract/Leptonica + libpng/libjpeg/libtiff/poppler), ZIP, any future image lib (sharp/libvips) | heap overflow in decoders, decompression bombs | `native-memory-bugs`, `memory-fuzzing` |
| Our own C/C++/Rust (if ever added) | `*.c`, `*.cc`, `*.rs`, `binding.gyp` | everything | `native-memory-bugs`, `memory-fuzzing` |

```bash
# What native code do we actually load?
cd comptaty
find node_modules/.pnpm -name '*.node' -not -path '*/test/*' 2>/dev/null | sed 's|node_modules/.pnpm/||' | sort -u
find . -path ./node_modules -prune -o \( -name '*.c' -o -name '*.cc' -o -name '*.cpp' -o -name '*.rs' -o -name 'binding.gyp' -o -name '*.wasm' \) -print
node -p 'require("./package.json").pnpm.onlyBuiltDependencies'
```

Then list **who feeds bytes in**: Modèle 7 / CIN uploads (`src/app/api/inscription/documents`),
receipts and bank statements for OCR, invoice HTML to Chromium, JSON bodies, Redis job payloads,
headers and cookies. Every untrusted byte stream reaching native code is a priority target.

## 2. Route each component

Load the skill of every row that matches. Most audits need two or three.

| Question | Skill |
|---|---|
| Can a buffer be over-read/over-written, freed twice, used after free, read uninitialised? (C, C++, unsafe Rust, N-API) | `native-memory-bugs` |
| Can JS code disclose stale memory, allocate without bound, overflow the stack, crash on a `RangeError`, or hold a detached buffer? | `node-memory-bugs` |
| Does RSS / heap grow without bound in the app or the worker? | `memory-leak-hunt` |
| We have a crash, a core, an exit code 134/139/137, an ASan report, a Prisma panic | `crash-triage` |
| A parser or native boundary needs evidence, not reading | `memory-fuzzing` |
| The bug is reachable from another tenant's data or leaks it | also `tenant-isolation-review` |
| Files, PDF, OCR, queue | also `data-flow-review` |

## 3. Mechanical sweeps (cheap — run them all)

Each hit is a **lead**, not a finding.

```bash
cd comptaty
# JS-level memory hazards
grep -rnE 'allocUnsafe(Slow)?|Buffer\(\s*[0-9a-z]|new Buffer\(' src | grep -v test
grep -rnE '\.buffer\b' src | grep -vE 'test|generated'                       # exposes the whole pool slab
grep -rnE 'arrayBuffer\(\)|\.text\(\)|\.json\(\)|formData\(\)' src/app src/lib | grep -v test   # whole body in memory: is size bounded first?
grep -rnE 'timingSafeEqual|readU?Int(8|16|32)|readBig|DataView|\.transfer\(|structuredClone' src | grep -v test
grep -rnE 'new Map\(|new Set\(|\[\]\s*;?$' src/lib src/worker | grep -vE 'test|generated'   # module-scope caches that never evict
grep -rnE 'setInterval|setTimeout|\.on\(|addEventListener|EventEmitter' src | grep -v test
grep -rnE 'JSON\.parse|canonical|recurs' src/lib | grep -v test              # deep input → stack overflow
# Native / dependency hazards
pnpm audit --prod                                                            # dependency metadata only, no client data
pnpm why @node-rs/argon2 @prisma/engines
```

For C/C++/Rust sources, run the sweeps in `native-memory-bugs` §4.

## 4. Dynamic evidence

Reading finds candidates; tools prove them. Pick from:

- Sanitizer builds (ASan + UBSan, MSan, TSan, LSan) and Valgrind → `native-memory-bugs` §5.
- Heap snapshots, `--trace-gc`, RSS trend under load → `memory-leak-hunt`.
- Fuzzing with sanitizers, Jazzer.js, fast-check → `memory-fuzzing`.
- Core dumps, gdb/lldb, llnode → `crash-triage`.

Run them against **local or dev** data only (`pnpm db:seed` demo accounts), never a production
copy.

## 5. Verify every finding

A memory finding is real when you can give: the **input** (exact bytes or request), the
**path** (`file:line` chain from entry point to the faulting access), the **observed effect**
(sanitizer report, crash signal, heap growth per request, bytes disclosed), and the **impact**
(who can send that input: signed-out visitor, any tenant, a custom-role employee, the worker).
Without a reproducer it is `needs-human-review`, not a blocker. Delegate an independent read to
the `security-reviewer` agent with the file list, not your conclusion.

## 6. Report

Use the `REVIEW.md` vocabulary. Memory bugs map like this:

| Effect | Label |
|---|---|
| attacker-reachable memory corruption (BOF, UAF, double free, OOB write, type confusion) | `blocker:bug` (say *exploitable* or *crash-only*) |
| memory disclosure of a secret, token, key or another request's data | `blocker:secret`; another tenant's data → `blocker:rls` |
| unauthenticated or cheap OOM / stack exhaustion / crash loop of the app or worker | `blocker:bug` (DoS) |
| slow leak, needs hours or privileged input | `blocker:bug` if reproducible, else `needs-human-review` |
| vulnerable native dependency with no reachable path proven | `needs-human-review` + the upgrade |

Each finding: `file:line` · label · CWE (e.g. CWE-787 OOB write, CWE-416 UAF, CWE-415 double
free, CWE-125 OOB read, CWE-908 uninitialised, CWE-401 leak, CWE-400/770 unbounded allocation,
CWE-674 recursion, CWE-476 NULL deref, CWE-190 integer overflow) · reproducer · impact · fix.
End with **APPROVED** or **CHANGES REQUIRED** and the exact tools/tests you ran with their
result. Never claim "no memory bugs" for a component you did not exercise.
