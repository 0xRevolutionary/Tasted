---
name: native-memory-bugs
description: Hunt memory-corruption bugs in native code — C, C++, unsafe Rust, N-API/node-addon-api addons, and the parsers Comptaty feeds attacker files to (Chromium, OCR/Tesseract/Leptonica, libpng/libjpeg/libtiff, poppler, zlib/ZIP, libvips). Covers stack and heap buffer overflows, off-by-one, out-of-bounds read/write, use-after-free, double free, invalid free, dangling pointers and references, iterator invalidation, uninitialised memory, integer overflow in size computations, NULL dereference / SEGV, format strings, type confusion, data races, and JS↔native lifetime bugs. Includes grep sweeps, ASan/UBSan/MSan/TSan/LSan and Valgrind recipes. Use for any review of native code, a .node addon, a native dependency upgrade, or a crash inside native frames.
---

# Native memory-corruption hunt

Read the code with one question per access: **what bounds this index, who owns this pointer,
and is it still alive here?** Load `crash-triage` when you already have a crash, and
`memory-fuzzing` to turn a suspicion into a reproducer.

## 1. Bug classes and what to look for

### Spatial — out of bounds (CWE-119/120/121/122/125/787)
- [ ] Every `memcpy`/`memmove`/`memset`/`strcpy`/`strcat`/`sprintf`/`gets`/`scanf("%s")`/`read`:
      destination size proven ≥ length written, from the **allocation**, not from a header field.
- [ ] Length/offset fields read from the input (PNG chunk length, PDF xref offset, ZIP local
      header, TIFF IFD count, JSON string length) checked against the **remaining** buffer before
      use — including `offset + len` overflow (`if (len > size - offset)`, never `offset + len > size`).
- [ ] Off-by-one: `<=` on an index, NUL terminator not counted, `strncpy` leaving no terminator,
      `sizeof(ptr)` instead of the array, `sizeof` of a struct vs. its flexible member.
- [ ] Signed/unsigned: a negative `int` length passed to `size_t`; `char` used as an index (signed
      on x86); `ssize_t` return of `read` used as unsigned.
- [ ] Stack arrays sized by input (`alloca`, VLAs) — stack clash / overflow.
- [ ] Rust: `get_unchecked`, `from_raw_parts(ptr, len)` with an unverified `len`, `set_len`
      before initialising, `ptr.add(n)` past the allocation, `copy_nonoverlapping` sizes.

### Temporal — lifetime (CWE-416/415/590/825)
- [ ] Use-after-free: pointer kept after `free`/`delete`/`realloc` (old pointer after a moving
      `realloc`), after a container reallocates (`std::vector::push_back` invalidating
      iterators, references and `data()`), after `std::string` grows, after `erase` in a loop.
- [ ] Returning a pointer/reference/`string_view`/`span` to a local, to a temporary
      (`std::string(...).c_str()`), or to a member of an object that dies first.
- [ ] Double free and invalid free: two owners of one raw pointer; `free` on a pointer from
      `new`, from the stack, or offset into a block; error paths that free then fall through to
      the common cleanup; missing `ptr = NULL` after free.
- [ ] Callbacks and async: a native callback firing after the object was destroyed (libuv
      handles closed twice, `uv_close` before the request finished, a thread-pool task touching
      a freed context).
- [ ] Rust: `unsafe` that fabricates `&'static`, `mem::transmute` of lifetimes, `Box::from_raw`
      twice, `ManuallyDrop`/`mem::forget` mismatches, `Pin` violations, self-referential structs.

### Initialisation and type (CWE-457/908/843/704)
- [ ] Reads of `malloc`'d, stack or struct-padding bytes before writing — especially memory then
      copied out to the caller (info leak) or used as a length.
- [ ] Type confusion: a `void*`/tagged union cast without checking the tag; `static_cast` down a
      hierarchy; N-API `napi_unwrap` / `napi_get_buffer_info` on a value of the wrong type.
- [ ] Rust: `MaybeUninit::assume_init` early, `mem::zeroed` on types with invalid zero.

### Arithmetic feeding memory (CWE-190/191/131)
- [ ] `malloc(count * size)` without overflow check (use `calloc` or checked mul);
      `width * height * channels` for images; `len + 1` wrapping at `SIZE_MAX`; 32-bit `int`
      lengths on >2 GB inputs.

### NULL and invalid pointers (CWE-476/824) → SEGV
- [ ] Unchecked `malloc`/`new (nothrow)`/`fopen`/`dlsym`/`getenv` results; optional pointers
      from parsers ("no such chunk"); N-API calls whose `napi_status` is ignored, leaving an
      out-parameter unset.

### Concurrency (CWE-362/366/567)
- [ ] Shared state across threads (libuv thread pool, `worker_threads`, Rust `Send`/`Sync`
      impls marked `unsafe`) without a lock; TOCTOU on a buffer another thread can resize.

### Format and misc
- [ ] Format string with user data as the format (`printf(user)`), `%n`.
- [ ] Recursion driven by input depth (nested PDF objects, JSON, XML) → stack exhaustion.

## 2. The JS ↔ native boundary (N-API, node-addon-api, napi-rs)

This is where JS code can trigger native bugs without writing any C:

- [ ] A `Buffer`/`TypedArray` pointer taken with `napi_get_buffer_info` / `napi_get_typedarray_info`
      and used **after the call returns** or on another thread, without a reference
      (`napi_create_reference`) — GC may free it, or JS may detach it (`ArrayBuffer.transfer`).
- [ ] Length from JS (`args[1]`) trusted instead of the buffer's real `byte_length`.
- [ ] External buffers (`napi_create_external_buffer`) whose finalizer frees memory still
      referenced natively, or never runs (leak).
- [ ] Async work (`napi_create_async_work`, napi-rs `Task`/`AsyncTask`) reading JS-owned memory
      from the thread pool.
- [ ] `napi_status` ignored after a pending exception; values used after `napi_throw`.
- [ ] Rust napi: `#[napi]` functions taking `&[u8]`/`Buffer` and spawning threads that outlive
      the call; `unsafe impl Send` on a wrapper of a JS handle.

For Comptaty today: `@node-rs/argon2` (Rust, hashes passwords — inputs are password and salt
from auth flows), Prisma engines (Rust; schema engine for migrations), and Node's own
OpenSSL/llhttp/zlib. Check they are current (`pnpm outdated`, `pnpm audit --prod`) before
reading their source — a known advisory beats a new hunt.

## 3. Parsers fed attacker bytes

Chromium (PDF rendering of invoice HTML), the OCR engine (receipts, bank statements, Modèle 7,
CIN photos), image decoders and archive code are the most likely memory-corruption surface we
expose. For each:

- [ ] Version pinned and patched; container image rebuilt on advisories.
- [ ] Runs in the **worker**, never in a request; in a sandbox: non-root, read-only FS, no
      network, seccomp, `--memory`/`ulimit -v` cap and a wall-clock timeout. A corrupted decoder
      in a sandbox is a crash, not a breach.
- [ ] Input type re-checked by magic bytes (`sniffModele7Mime` in `src/lib/contracts/modele7-file.ts`)
      and bounded in size and **decoded** dimensions before it reaches the decoder.
- [ ] Chromium launched with its sandbox on (never `--no-sandbox` in production), JS off,
      network off.

## 4. Sweeps for C/C++/Rust sources

```bash
# Dangerous functions
grep -rnE '\b(strcpy|strcat|sprintf|vsprintf|gets|scanf|sscanf|strtok|alloca|memcpy|memmove|strncpy|realloc)\s*\(' --include='*.[ch]' --include='*.cc' --include='*.cpp' --include='*.hpp' .
# Allocation arithmetic
grep -rnE 'malloc\s*\([^)]*\*|new\s+\w+\[[^]]*\*' --include='*.[ch]' --include='*.cc' --include='*.cpp' .
# printf-family with a non-literal format
grep -rnE '\b(printf|fprintf|syslog|snprintf)\s*\(\s*[a-z_]+\s*[,)]' --include='*.[ch]' --include='*.cc' --include='*.cpp' .
# Raw ownership in C++
grep -rnE '\bdelete\b|\bfree\s*\(|\.c_str\(\)|string_view|\.data\(\)' --include='*.cc' --include='*.cpp' --include='*.hpp' .
# Rust unsafe surface
grep -rnE 'unsafe\s*(\{|fn|impl)|get_unchecked|from_raw_parts|set_len|transmute|assume_init|Box::from_raw|static mut' --include='*.rs' .
# N-API boundary
grep -rnE 'napi_get_(buffer|typedarray|arraybuffer)_info|napi_create_external|napi_create_async_work|napi_unwrap|Napi::Buffer|Napi::External' .
```

`cargo geiger` counts `unsafe` per crate; `cargo audit` checks RustSec; `cppcheck`, `clang-tidy`
(`bugprone-*`, `cppcoreguidelines-*`, `clang-analyzer-*`) and `scan-build` give static leads.

## 5. Prove it with sanitizers

```bash
# C/C++ — ASan + UBSan (overflows, UAF, double free, leaks via LSan, UB)
CFLAGS='-fsanitize=address,undefined -fno-omit-frame-pointer -g -O1' \
CXXFLAGS="$CFLAGS" LDFLAGS='-fsanitize=address,undefined' make
ASAN_OPTIONS=detect_leaks=1:abort_on_error=1:detect_stack_use_after_return=1:strict_string_checks=1 ./prog < input

# Uninitialised reads (clang only, everything must be instrumented)
clang -fsanitize=memory -fsanitize-memory-track-origins=2 -g -O1 ...
# Data races
clang -fsanitize=thread -g -O1 ...

# No rebuild possible → Valgrind (slower, catches UAF, uninit, leaks)
valgrind --tool=memcheck --leak-check=full --track-origins=yes --error-exitcode=99 ./prog input

# Rust
cargo +nightly miri test                                   # UB in unsafe code
RUSTFLAGS='-Zsanitizer=address' cargo +nightly test --target x86_64-unknown-linux-gnu

# A native Node addon under ASan: rebuild the addon with ASan, then preload the runtime
LD_PRELOAD=$(gcc -print-file-name=libasan.so) ASAN_OPTIONS=detect_leaks=0 node repro.mjs
# (detect_leaks=0: V8 itself "leaks" at exit and drowns the report)
```

Hardening flags to check in any build we own: `-D_FORTIFY_SOURCE=3 -fstack-protector-strong
-fstack-clash-protection -fPIE -pie -Wl,-z,relro,-z,now`, and `-Wall -Wextra -Wconversion
-Wformat-security`.

## 6. Writing the finding

`file:line` of the faulting access **and** of the root cause (where the bound or lifetime went
wrong), the CWE, the sanitizer report or crash trace, the minimal input, who can send it, and
whether it is a read (disclosure), a write (likely exploitable), or a NULL/abort (DoS). Fix
pattern: bound by the allocation, single owner (`std::unique_ptr`, Rust ownership), checked
arithmetic, `calloc`, sandbox the parser. Report with the labels in `memory-safety-audit` §6.
