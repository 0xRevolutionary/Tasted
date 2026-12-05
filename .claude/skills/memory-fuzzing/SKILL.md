---
name: memory-fuzzing
description: Find memory bugs by fuzzing — write and run harnesses with libFuzzer, AFL++, honggfuzz and cargo-fuzz under AddressSanitizer/UBSan/MSan for native code and parsers (image, PDF, ZIP, OCR inputs, N-API addons), Jazzer.js for Node code, and fast-check property tests for Comptaty's TypeScript parsers and engines (magic-byte sniffing, canonical JSON, contract parsing, money/VAT inputs). Covers choosing targets, seed corpora and dictionaries, structure-aware mutation, resource limits that catch OOM and timeouts, crash collection, minimisation, coverage measurement, and keeping all corpora and crashes inside Morocco. Use when a parser, decoder, native boundary or input-handling function needs evidence of memory safety, or to reproduce a suspected overflow, UAF, leak or crash.
---

# Memory fuzzing

Fuzzing proves what reading suspects. Every harness must be **deterministic, fast (>1 000
exec/s ideally), and fail loudly** — a sanitizer abort, a thrown error the property forbids, a
timeout, or an allocation over the limit. Triage what it finds with `crash-triage`.

> Corpora are built from **synthetic** files only — never real CIN photos, Modèle 7, bank
> statements or production JSON. Do not submit Comptaty harnesses or crashes to OSS-Fuzz,
> ClusterFuzz or any hosted fuzzing service (rule 10). Run locally or on a Rabat-zone box.

## 1. Pick targets

Rank by *untrusted bytes × unsafe code × reachability*:

1. Native decoders behind uploads and OCR (PNG/JPEG/TIFF/PDF/ZIP libraries, Tesseract/Leptonica)
   — fuzz the library entry point we call, at the version we ship.
2. Native addons we call with input (`@node-rs/argon2` with arbitrary password/salt bytes).
3. Our TS parsers and engines: `sniffModele7Mime` (`src/lib/contracts/modele7-file.ts`),
   zod contracts in `src/lib/contracts`, canonical JSON + SHA-256 and `Money` in
   `src/lib/domain`, cookie/token parsing (`src/lib/security/session-cookies.ts`,
   `invitation-token.ts`), `unseal` (`src/lib/security/seal.ts`), CSV/OCR result parsers.

## 2. TypeScript — fast-check (already in the repo)

The cheapest memory-bug fuzzer for our code: properties that must hold for **any** input.

```ts
import fc from "fast-check";
import { describe, it, expect } from "vitest";
import { sniffModele7Mime } from "@/lib/contracts/modele7-file";

describe("sniffModele7Mime", () => {
  it("never throws and only answers an allowed type, for any bytes", () => {
    fc.assert(
      fc.property(fc.uint8Array({ maxLength: 64 }), (bytes) => {
        const mime = sniffModele7Mime(bytes);
        expect([null, "application/pdf", "image/jpeg", "image/png"]).toContain(mime);
      }),
      { numRuns: 20_000 },
    );
  });
});
```

Properties worth writing for memory classes:
- **never throws** an unexpected error (`RangeError`, `TypeError`) for arbitrary bytes/strings —
  only the domain error;
- **bounded**: output size ≤ f(input size); depth > N refused (`fc.letrec` to build deep JSON);
- **round-trip**: `parse(serialize(x)) == x`, `unseal(seal(x)) == x`, tampered input refused;
- **no aliasing**: mutating the input after the call does not change the result.

Run with `pnpm test`; keep `numRuns` modest in CI and raise it locally. Save each failing
`seed`/`path` fast-check prints as a fixed regression case.

## 3. Node — Jazzer.js (coverage-guided)

```bash
# In a scratch directory, not in comptaty/ (do not add the dependency to the app without asking)
pnpm add -D @jazzer.js/core
cat > fuzz_sniff.js <<'EOF'
const { sniffModele7Mime } = require("./build/modele7-file.js"); // transpiled target
module.exports.fuzz = (data) => { sniffModele7Mime(new Uint8Array(data)); };
EOF
npx jazzer fuzz_sniff corpus/ -- -max_len=4096 -timeout=5 -rss_limit_mb=1024
```

Jazzer.js reports uncaught exceptions, timeouts and RSS overruns; its sanitizers also flag
prototype pollution and command injection. Native addons it loads can be built with ASan
(`native-memory-bugs` §5) to catch corruption underneath.

## 4. Native — libFuzzer / AFL++ / honggfuzz / cargo-fuzz

```c
// fuzz_decode.c — one entry point, no global state, no exit(), free everything
#include <stdint.h>
#include <stddef.h>
int LLVMFuzzerTestOneInput(const uint8_t *data, size_t size) {
  image_t *img = decode_image(data, size);   // the library API we really call
  if (img) image_free(img);
  return 0;
}
```

```bash
# libFuzzer + ASan + UBSan
clang -g -O1 -fsanitize=fuzzer,address,undefined fuzz_decode.c libdecoder.a -o fuzz_decode
./fuzz_decode corpus/ -dict=png.dict -max_len=1048576 -rss_limit_mb=2048 -timeout=10 \
              -jobs=$(nproc) -workers=$(nproc) -artifact_prefix=crashes/
# MSan variant (rebuild every dependency with MSan) for uninitialised reads
clang -g -O1 -fsanitize=fuzzer,memory -fsanitize-memory-track-origins ...

# AFL++ (good for binaries reading a file)
CC=afl-clang-fast AFL_USE_ASAN=1 AFL_USE_UBSAN=1 make
afl-fuzz -i seeds -o out -m none -t 5000 -- ./target @@
# CmpLog for magic values/checksums:  afl-clang-fast with AFL_LLVM_CMPLOG=1, run with -c ./target.cmplog

# Rust
cargo install cargo-fuzz && cargo fuzz init && cargo +nightly fuzz run decode -- -rss_limit_mb=2048
```

`-rss_limit_mb` and `-malloc_limit_mb` turn decompression bombs and unbounded allocations into
reported findings instead of a frozen machine; `-timeout` catches algorithmic blow-ups.
LeakSanitizer is on by default with ASan in libFuzzer — leaks per input are reported too.

## 5. Corpus, dictionaries, structure

- Seeds: small, valid, diverse synthetic files — a 1-page PDF, 1×1 PNG/JPEG, an empty and a
  nested ZIP, minimal valid JSON documents. Minimise: `./fuzz -merge=1 min/ corpus/`,
  `afl-cmin`.
- Dictionaries: format tokens (`%PDF-`, `obj`, `endobj`, `xref`, `IHDR`, `IDAT`, `PK\x03\x04`,
  JSON keys of the canonical schema 1.0).
- Structure-aware: for JSON/contracts, mutate a parsed tree (fast-check arbitraries, libFuzzer
  `LLVMFuzzerCustomMutator`, libprotobuf-mutator) so inputs pass the first validation layer and
  reach deep code.

## 6. Measure and stop

- Coverage: `-print_coverage=1`, `llvm-cov` with `-fprofile-instr-generate -fcoverage-mapping`,
  `afl-showmap`/`afl-plot`; for fast-check, Vitest coverage on the target file.
- Stop when coverage plateaus for hours and every interesting branch (length checks, error
  paths) is covered; note uncovered regions in the report.
- Every crash → `crash-triage` (minimise, dedupe, classify) → a regression test or seed kept in
  a fixtures directory (synthetic data only) → the finding with labels from
  `memory-safety-audit` §6.
