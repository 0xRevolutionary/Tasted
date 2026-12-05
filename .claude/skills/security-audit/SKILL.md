---
name: security-audit
description: Run a full security review of a branch, a PR or a set of files in Comptaty — scope the diff, send each changed file to the right specialist checklist (tenant isolation, Next.js server surface, sessions, files and data flow), run the mechanical sweeps and the guard tests, verify every finding with a concrete attack, and report with the REVIEW.md labels. Use whenever asked for a security review, audit, pentest-style pass, "is this safe to merge", or before opening a PR that touches auth, queries, permissions, route handlers, server actions, uploads, migrations or the worker.
---

# Security audit — the orchestrator

You **read and report**. Do not edit code during an audit; propose the fix in the finding.
All commands run from `comptaty/`.

## 1. Scope

```bash
git fetch origin dev --quiet
git diff --name-only origin/dev...HEAD          # a branch
gh pr diff <PR> --name-only                     # a PR
```

Read every changed file **in full**, plus the code it calls one level down (service → `withUser`
→ policy). A diff hides the missing check that was never written.

## 2. Route each file to its checklist

Load the skill of every row that matches. Most PRs need two or three.

| Changed path | Skill to load |
|---|---|
| `prisma/schema.prisma`, `prisma/migrations/**`, `src/lib/db/**`, any `withUser` / `withBackoffice` / `$queryRaw` | `tenant-isolation-review` |
| `src/app/**/page.tsx`, `layout.tsx`, `route.ts`, `src/lib/actions/**`, `src/proxy.ts`, `next.config.ts`, any `"use client"` file receiving props | `security-bugs` (Next.js 16 / RSC) |
| `src/lib/auth.ts`, `src/lib/session/**`, `src/lib/security/**`, `src/app/(auth)/**`, `src/app/api/auth/**`, `src/app/api/session/**`, anything 2FA, invitation, password reset | `auth-session-review` |
| uploads (`formData`, `File`), `src/lib/storage/**`, `src/lib/mail/**`, `src/lib/queue/**`, `src/worker/**`, PDF/OCR/ZIP, logs, any third-party call | `data-flow-review` |
| a new module, a new actor, a new public surface (`/p/[token]`, marketplace, backoffice screen) | `threat-model` first, then the rows above |
| `Buffer` / `Uint8Array` / crypto code, body parsing, recursion over input, native addons, PDF/OCR/image/ZIP parsers, a crash, an OOM or memory growth | `memory-safety-audit` (routes to `node-memory-bugs`, `native-memory-bugs`, `memory-leak-hunt`, `crash-triage`, `memory-fuzzing`) |
| money, documents, VAT | also run the `ledger-auditor` agent |

## 3. Mechanical sweeps (run them all, they are cheap)

Each hit is a **lead**, not a finding — open the file and decide.

```bash
# Every Server Action export: each must read the session, parse with zod, and let a service decide.
grep -rln '^"use server"' src

# Prisma outside a scoped transaction (no app.user_id → RLS sees nobody, or worse, a non-RLS table).
grep -rnE 'prisma\.[a-zA-Z]+\.(find|create|update|delete|upsert|count|aggregate|groupBy)' src/lib src/app | grep -v test

# Raw SQL built from strings.
grep -rnE '\$(query|execute)RawUnsafe|Prisma\.raw\(' src | grep -v generated

# The one door to the session (no-direct-session.test.ts enforces it — check it still does).
grep -rn 'auth\.api\.getSession' src | grep -v test

# Server-only modules that forgot the guard. A pure module with no I/O and no secret
# (rls-registry.ts, session-replay.ts…) may omit it; anything reading env, DB or keys may not.
for f in src/lib/{services,db,security,storage,mail,queue}/*.ts; do
  case "$f" in *.test.ts) continue;; esac
  grep -q 'import "server-only"' "$f" || echo "missing server-only: $f"
done

# Client-side leaks and XSS sinks.
grep -rn 'NEXT_PUBLIC_' src next.config.ts
grep -rn 'dangerouslySetInnerHTML\|innerHTML\s*=' src

# 403 where rule 4 wants 404.
grep -rn '"FORBIDDEN"' src/lib | grep -v test

# Redirects and URLs built from request input (open redirect, host-header poisoning).
grep -rnE 'redirect\(|x-forwarded-host|headers\(\)\.get\("host"\)' src | grep -v test

# Caches that could serve one user's data to another.
grep -rnE '"use cache"|unstable_cache|revalidate\s*=' src

# Database escape hatches.
grep -rnE 'DISABLE ROW LEVEL|NO FORCE ROW LEVEL|BYPASSRLS|SECURITY DEFINER|CREATE (OR REPLACE )?VIEW|TRUNCATE' prisma/migrations
```

## 4. Guard tests

```bash
pnpm test            # unit: no-direct-session, closed-for-security, session-rules, client-ip, seal…
pnpm typecheck
pnpm test:integration   # needs a live DB (asks permission): RLS isolation, rls-registry, rate-limit
```

A new table, action or handler without its attack test is itself a finding (`needs-human-review`
at least): foreign-entity id → 404, missing permission → 403, signed out → 401, wrong Origin → 400.

## 5. Delegate, then verify

- Run the `security-reviewer` agent on the diff for an independent read. Give it the file list,
  not your conclusions.
- **Verify every finding before reporting it.** Write the concrete attack: who the caller is
  (role, entity, session state), the exact request (method, path, body, headers), what they get,
  and what they should get. If you cannot write it, it is `needs-human-review`, not a blocker.
- Check `spec/DECISIONS.md` before flagging a behaviour: a decision may allow it.

## 6. Report

One finding per problem, most severe first, in the `REVIEW.md` vocabulary:

| Label | Security meaning |
|---|---|
| `blocker:rls` | another entity's row readable, writable or provably existing |
| `blocker:permission` | a role does what `32-qui-voit-quoi.md` forbids; a check only in React |
| `blocker:secret` | a secret committed, logged, sent to the browser or put in a `NEXT_PUBLIC_` var |
| `blocker:morocco` | client data or a script/font leaves Morocco |
| `blocker:immutable` | audit or document trail can be altered or skipped |
| `blocker:bug` | any other exploitable flaw (auth bypass, CSRF, open redirect, XSS, DoS) |
| `needs-human-review` | plausible but unproven, or the spec is unclear |

Each finding: `file:line` · label · rule id (`rule 4`, `RG-SOC-021`…) · the attack (§5) · the fix.
End with a verdict: **APPROVED** or **CHANGES REQUIRED**, and the list of tests you ran with
their result. Never write "tests pass" for a suite you did not run.
