---
name: crash-triage
description: Triage and root-cause crashes — SIGSEGV (segmentation fault, exit 139), SIGABRT (exit 134, assertion, double free detected, V8 FATAL ERROR heap out of memory), SIGBUS, SIGILL, SIGFPE, OOM kills (exit 137), stack overflows, Rust panics in Prisma engines or napi addons, Chromium renderer crashes, and AddressSanitizer / UBSan / MSan / Valgrind reports. Covers enabling and reading core dumps (coredumpctl, ulimit -c), gdb/lldb backtraces, llnode for Node cores, node --report and --abort-on-uncaught-exception, dmesg for OOM-killer, reading a sanitizer report (READ vs WRITE, freed-by / allocated-by stacks, shadow bytes), minimising the reproducer, deduplicating, and classifying exploitability. Use whenever a process crashes, a container restarts, a test segfaults, or a fuzzer produces a crash.
---

# Crash triage

Goal: from "it crashed" to **root cause + minimal reproducer + exploitability class**. A crash
is evidence of a memory bug until proven otherwise. Cores and reports contain process memory —
client data and secrets — so they stay on the machine, in the scratchpad (rule 10).

## 1. Identify what died and how

| Signal / exit | Meaning | First look |
|---|---|---|
| 139 / SIGSEGV | invalid memory access — NULL deref, wild pointer, UAF, stack overflow in native | core dump, backtrace |
| 134 / SIGABRT | `abort()`: failed assert, glibc `double free or corruption`, `free(): invalid pointer`, V8 `FATAL ERROR`, Rust `panic=abort`, ASan exit | stderr, core |
| 137 / SIGKILL | killed — almost always the OOM killer or the container memory limit | `dmesg`, container events |
| 135 / SIGBUS | misaligned or truncated mmap'd file access | file mmaps |
| 132 SIGILL / 136 SIGFPE | bad instruction (corrupted return address, CPU feature) / divide by zero | backtrace |
| Node `RangeError: Maximum call stack size exceeded` | JS recursion depth | the JS stack — see `node-memory-bugs` §3 |
| Node `JavaScript heap out of memory` | V8 heap limit | see `node-memory-bugs` §4, `memory-leak-hunt` |

```bash
dmesg -T | grep -iE 'killed process|out of memory|segfault|general protection' | tail
journalctl -k --since '1 hour ago' | grep -iE 'oom|segfault'
docker inspect <container> --format '{{.State.OOMKilled}} {{.State.ExitCode}}'
```

A kernel `segfault at 0 ip … sp … error 4 in libfoo.so[…]` line gives the faulting address (0 →
NULL deref), the instruction pointer, and the library — map `ip - base` to a symbol with
`addr2line -e libfoo.so -f <offset>`.

## 2. Get a core and a backtrace

```bash
ulimit -c unlimited                                  # in the shell that runs the process
cat /proc/sys/kernel/core_pattern                    # where cores go (systemd-coredump?)
coredumpctl list ; coredumpctl info <pid> ; coredumpctl debug <pid>

gdb -q ./prog core           # or: gdb -q --args ./prog input
(gdb) bt full                # backtrace with locals
(gdb) info registers ; x/8i $pc ; info sharedlibrary
(gdb) frame N ; p *ptr ; p len
(gdb) thread apply all bt    # races, thread-pool crashes
```

**Node processes:**

```bash
node --abort-on-uncaught-exception app.mjs           # core on JS throw, not just native faults
node --report-on-signal --report-on-fatalerror --report-uncaught-exception --report-directory=<scratch> app.mjs
# The report (JSON) has JS + native stacks, heap stats, loaded libs, libuv handles.
llnode node -c core          # then: v8 bt ; v8 findjsobjects ; v8 inspect <addr>
```

Rust panics: rerun with `RUST_BACKTRACE=full`. Prisma engine panics print a message with the
engine version — check the Prisma issue tracker for that version before digging.
Chromium: launch with `--enable-logging=stderr --v=1`; renderer crashes appear as
`Target closed` / `Page crashed` in the driver — the crashing input is the HTML/PDF you fed it.

## 3. Read a sanitizer report

```
==1234==ERROR: AddressSanitizer: heap-use-after-free on address 0x6020000000f0 ...
READ of size 4 at 0x6020000000f0 thread T0
    #0 parse_chunk src/png.c:212          ← faulting access
freed by thread T0 here:
    #0 free ... #1 release_chunk src/png.c:180   ← who freed it
previously allocated by thread T0 here:
    #0 malloc ... #1 new_chunk src/png.c:95      ← who allocated it
```

- Bug type: `heap-buffer-overflow`, `stack-buffer-overflow`, `global-buffer-overflow`,
  `heap-use-after-free`, `stack-use-after-return`, `stack-use-after-scope`, `double-free`,
  `attempting free on address which was not malloc()-ed`, `memcpy-param-overlap`,
  `alloc-dealloc-mismatch`, `SEGV on unknown address`, LSan `detected memory leaks`,
  MSan `use-of-uninitialized-value` (with `track-origins` it shows where the value was born),
  UBSan `runtime error: signed integer overflow / shift / misaligned / null pointer`.
- **READ vs WRITE** and the **size**; "located N bytes to the right of M-byte region" tells you
  the bound that was missed.
- Root cause is usually not frame #0: it is where the length was computed, the pointer was kept,
  or the second owner was created. Walk up to it.
- Symbolize: `ASAN_SYMBOLIZER_PATH=$(which llvm-symbolizer)`; build with `-g`.

## 4. Minimise, deduplicate, confirm

```bash
# Minimise a crashing input (libFuzzer build)
./fuzzer -minimize_crash=1 -runs=100000 crash-<hash>
# AFL++
afl-tmin -i crash -o crash.min -- ./target @@
# Any program: creduce / cvise for text inputs, or bisect the input by hand
```

- Deduplicate by the top 3–5 **symbolized** frames of the faulting stack plus the bug type —
  not by the input.
- Re-run the minimised input 10× (flaky = race or uninitialised memory → TSan/MSan).
- Bisect the version that introduced it (`git bisect run ./repro.sh`) when it is a regression.

## 5. Classify exploitability

| Class | Typical evidence | Severity |
|---|---|---|
| Write primitive | OOB WRITE, UAF with later write, double free, heap metadata corruption, overwritten return address (SIGILL/odd `pc`) | likely exploitable → `blocker:bug` |
| Read primitive | OOB READ / UAF READ whose bytes reach a response, log or file | disclosure → `blocker:secret` (or `blocker:rls` across tenants) |
| Controlled NULL / abort | NULL+small offset, assert, `panic`, V8 OOM | DoS → `blocker:bug` if reachable cheaply |
| Not reachable from input | only from trusted config or tests | `needs-human-review` + fix |

Tools that help on native crashes: gdb `exploitable` plugin, CASR (`casr-san`, `casr-gdb`).
Treat their verdict as a hint; your reasoning about what the attacker controls decides.

## 6. Report

`file:line` of the fault and of the root cause · signal/exit code · sanitizer or backtrace
excerpt (no memory dumps with client data) · minimal reproducer · who can trigger it · class
from §5 · fix · the regression test or fuzz seed added. Labels per `memory-safety-audit` §6.
