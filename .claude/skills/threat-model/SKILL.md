---
name: threat-model
description: Build a threat model for a Comptaty feature or build module before (or while) coding it — list the assets, the actors who could attack them (other tenant, custom-role employee, external accountant and firm roles, marketplace firm, backoffice roles, public-link visitor, pending sign-up, compromised worker), walk STRIDE over each entry point, and turn every credible abuse case into a required server check and an attack test. Use when starting a BM module, adding a new actor or public surface (portal /p/[token], marketplace, backoffice screen, payments), or when asked "what could go wrong security-wise".
---

# Threat modelling a Comptaty feature

Output a short document (in the plan, or the PR description) — not a lecture. The value is the
**abuse-case → check → test** table at the end.

## 1. Assets touched

Pick the ones the feature reads or writes:

- An entity's books: documents, parties, products, expenses, payments, bank lines, VAT returns.
- The **integrity trail**: frozen `structured_json`, SHA-256 chain, numbering sequence,
  `audit_event`, declaration locks (rules 3, 5, 7, 8).
- Identity data: CIN photos, RIB, ICE, Modèle 7, accountant Ordre/OPCA files.
- Credentials: sessions, refresh tokens, TOTP secrets, recovery codes, invitation/reset/portal tokens.
- Money flows: subscription payments, marketplace fee collection and payouts.

## 2. Actors (from `32-qui-voit-quoi.md` and `spec/DECISIONS.md`)

| Actor | Legitimate reach | Typical abuse |
|---|---|---|
| Anonymous visitor | public pages, sign-up, `/p/[token]` | token guessing, enumeration, DoS by upload/body |
| Pending sign-up (A11) | own registration only | reach the app before approval, swap documents after a pass |
| Owner of entity A | everything of A | read/write entity B by id, forge totals, alter a validated document |
| Employee (custom role) | screens of their permissions | call the action behind a hidden button, escalate own role |
| External accountant — firm Admin / Employé | shared dossiers per firm rules | keep access after the mandate ends, see a colleague's own clients |
| Marketplace firm | its profile, quote requests, mandates | read clients it has no mandate for, tamper with payouts |
| Backoffice Admin / Sales / Marketplace | `/admin` screens per role | read client books beyond the directory, act without journal |
| Worker / Redis | queued jobs | replayed or forged job, data in job payload or logs |

Removed actors must stay removed: Comptaty internal accountant, backoffice Support
(`DECISIONS.md` 12/11, 13/11, 15/11/2026).

## 3. STRIDE per entry point

For each page, Route Handler, Server Action and job the feature adds:

| | Question for this entry point | Comptaty mechanism to check |
|---|---|---|
| **S**poofing | Can the caller pretend to be someone else? | `current-session.ts` door, MFA pending, invitation bound to e-mail |
| **T**ampering | Can they change data they should not, or a value the server should compute? | RLS `WITH CHECK`, server recomputes totals (Money), `document_immutable` |
| **R**epudiation | Will we know who did it? | `audit_event` in the same transaction (actor, ip, trace_id, before/after) |
| **I**nformation disclosure | Can they read or *infer* another entity's data? | RLS, 404-never-403, DTO props, no existence oracle |
| **D**enial of service | Can they exhaust CPU, memory, disk, mail or money? | `assertBodySize`, rate limits, worker for heavy work, upload limits |
| **E**levation of privilege | Can they gain a role or permission? | `requireEntityPermission` / owner-only codes / `requireFreshAuth` |

Also ask: what happens on **retry, race and replay** (double-submit validation, two tabs, a job
run twice), and on **state transitions** (draft → validated → credit note; period open → locked).

## 4. The deliverable

| # | Abuse case (actor + action) | Impact | Server check that stops it (file) | Attack test (name) |
|---|---|---|---|---|
| 1 | Employee without `document.valider` POSTs the validate action directly | unauthorised numbering | `requireEntityPermission(…, "document.valider")` in the service | `rejects validation without permission (RG-ROL-…)` |
| … | | | | |

Every row with no check is a design gap to fix before coding; every row with no test is a test to
write with the feature (`test-writer` agent). Cite the `RG-…` rule each check enforces. Open
questions the spec does not answer go to `needs-human-review`, not into an invented rule.
