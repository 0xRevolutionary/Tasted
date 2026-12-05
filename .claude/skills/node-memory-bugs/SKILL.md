---
name: node-memory-bugs
description: Hunt memory bugs that TypeScript/Node.js code can still have despite a garbage collector — uninitialised memory disclosure via Buffer.allocUnsafe and the shared Buffer pool (buf.buffer), TypedArray/DataView out-of-bounds that silently read undefined or throw RangeError, detached ArrayBuffers, RangeError crashes (timingSafeEqual length mismatch, invalid string length, Maximum call stack size exceeded), unbounded allocations and heap-exhaustion DoS (whole bodies in memory, Content-Length trust, decompression bombs, huge JSON, Redis job payloads), and out-of-memory kills of the Next.js server or the BullMQ worker. Use for any Comptaty change touching Buffer, Uint8Array, crypto, request bodies, uploads, parsing, recursion, the worker, or when the app crashes with a RangeError or JavaScript heap out of memory.
---

# Node / V8 memory bugs

JS cannot overflow a buffer into another object, but it **can** disclose stale memory, crash the
process, and run out of heap. In a multi-tenant server, any of these hits every client at once.
For growth over time load `memory-leak-hunt`; for native frames in the crash load
`native-memory-bugs`.

## 1. Disclosure of stale memory (CWE-908/200/226)

- [ ] `Buffer.allocUnsafe(n)` / `allocUnsafeSlow(n)` / legacy `new Buffer(n)` contain whatever
      the process freed before — other requests' bodies, tokens, keys. Allowed only when every
      byte is written before the buffer is read or sent. Otherwise `Buffer.alloc(n)`.
- [ ] `Buffer.from(string)`, `Buffer.concat`, small `allocUnsafe` come from an **8 KB shared
      pool**: `buf.buffer` is the whole pool slab, and `new Uint8Array(buf.buffer)` or sending
      `buf.buffer` to a worker / `postMessage` / a native lib / a response exposes neighbours.
      Use `buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)` or copy.
- [ ] `buf.slice()`/`subarray()` share memory with the parent: a "copy" that is later mutated, or
      a secret zeroed in one view but alive in the parent.
- [ ] Secrets (TOTP keys, sealed-job keys from `src/lib/security/seal.ts`, refresh tokens) kept
      in long-lived module-scope variables or strings show up in heap snapshots and core dumps;
      keep them in `Buffer`s you can `fill(0)` when practical, and never log them.

## 2. Out of bounds and invalid views (CWE-125/787 in JS clothes)

- [ ] Typed-array reads past the end return `undefined`, writes are **silently dropped**:
      a magic-byte sniffer (`bytes[i] === b`) on a 2-byte file, a length field read from
      `bytes[off]` beyond the end becoming `NaN`, a checksum computed over missing bytes. Check
      `bytes.length >= needed` first.
- [ ] `buf.readUInt32BE(off)` / `DataView#getUint32` / `readBigInt64LE` **throw** `RangeError`
      past the end — an unhandled throw in a parser is a 500 or, in the worker, a failed job loop.
- [ ] `new Uint32Array(buffer, offset)` throws when `offset` is not aligned or out of range.
- [ ] Detached buffers: after `ArrayBuffer.prototype.transfer()`, `structuredClone(x, {transfer})`
      or `postMessage(x, [x])`, every view has length 0 — a later read returns `undefined`.

## 3. Crashes from RangeError and stack exhaustion (CWE-248/674)

- [ ] `crypto.timingSafeEqual(a, b)` throws when **byte** lengths differ. Comparing
      `a.length === b.length` on strings first is not enough: `"é"` is 1 UTF-16 unit and
      2 UTF-8 bytes. Compare `Buffer.byteLength` or hash both sides first. Example:
      `sameCode` in `src/lib/security/totp.ts` compares string lengths only; it is safe today
      because every caller's contract enforces `^\d{6}$` first — a new caller that skips that
      contract turns a non-ASCII code into a 500. Check that each call site validates first.
- [ ] Recursion over input structure (canonical JSON + SHA-256 in `src/lib/domain`, deep-merge,
      tree walkers, zod recursive schemas, `JSON.stringify` of cyclic data) → `Maximum call
      stack size exceeded`. Bound depth or iterate with an explicit stack.
- [ ] String/array size limits: `"x".repeat(n)`, `Array(n)`, `Buffer.alloc(n)`,
      `new Array(len)` from input → `RangeError: Invalid string length / array length` or OOM.
- [ ] `JSON.parse` of a 100 MB body allocates several times its size; `.json()` / `.text()` /
      `.arrayBuffer()` / `formData()` read the **whole** body.

## 4. Unbounded allocation — heap-exhaustion DoS (CWE-400/770/789/409)

A Node process dies at its heap limit (`FATAL ERROR: ... JavaScript heap out of memory`, exit
134) or is OOM-killed by the container (exit 137). Check every place input sizes an allocation:

- [ ] Body size bounded **before** reading: `assertBodySize()` in `src/lib/http/route.ts` runs
      before `formData()`/`json()`. It trusts `Content-Length`; confirm the runtime enforces the
      declared length (no chunked body slipping past) and that every Route Handler reading a body
      calls it. Server Actions are bounded by `proxy.ts` and Next's action body limit.
- [ ] Uploads: `fileFrom()` copies the whole file into a `Uint8Array` — fine under the 10 MB
      Modèle 7 cap, not for a future unbounded endpoint (stream instead).
- [ ] Per-request fan-out: one request creating N rows/jobs/emails where N comes from input
      (bulk import lines, recipients, `take`/`limit` not capped — see `src/lib/domain/pagination.ts`).
- [ ] Decompression and decoding: gzip/deflate bodies, ZIP entries, PNG/JPEG decoded pixel
      count (`width × height × 4`), PDF page count — cap the **output**, not the input.
- [ ] Redis/BullMQ: job payload sizes and queue length bounded; `removeOnComplete`/`removeOnFail`
      set so Redis memory does not grow forever; a poison job retried in a tight loop.
- [ ] Regex on large input (catastrophic backtracking) burns CPU and holds the input in memory.
- [ ] Prisma: `findMany` without `take` on a table a tenant can grow; `include` trees that
      multiply rows; loading `structured_json` blobs for a list view.

## 5. Process-level settings

- [ ] The worker and the app have a memory limit that matches the container
      (`--max-old-space-size` ≈ 75 % of the container RAM) so V8 GCs before the kernel kills.
- [ ] `--heapsnapshot-near-heap-limit=1` and `--report-on-fatalerror` (write to a private volume)
      in staging to get evidence from an OOM — never ship those files off-platform (rule 10).
- [ ] `unhandledRejection` / `uncaughtException` handlers log and exit; they never swallow and
      continue with corrupted state.
- [ ] Headless Chromium and OCR run as child processes/containers with their own caps — their
      memory is not counted in V8's heap.

## 6. Prove it

```bash
cd comptaty
# Disclosure: show non-zero bytes in an "empty" buffer
node -e 'const b=Buffer.allocUnsafe(4096); console.log(b.some(x=>x!==0))'
# Pool slab exposure
node -e 'const b=Buffer.from("secret"); console.log(b.buffer.byteLength, b.byteOffset)'
# Crash: timingSafeEqual length mismatch
node -e 'const {timingSafeEqual}=require("crypto"); const a="é12345",b="123456"; console.log(a.length===b.length); timingSafeEqual(Buffer.from(a),Buffer.from(b))'
# OOM threshold of a code path: run it with a tiny heap
node --max-old-space-size=64 --trace-gc repro.mjs
# Stack depth needed by a recursive function
node --stack-size=200 repro.mjs
```

Turn each confirmed bug into a Vitest regression (and a fast-check property for parsers:
"never throws for any `Uint8Array`", "depth ≤ N accepted, > N refused with a domain error").
Report with the labels in `memory-safety-audit` §6 — a crash or OOM reachable by a signed-out
visitor is `blocker:bug`.
