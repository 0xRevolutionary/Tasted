---
name: new-api-module
description: The exact pattern for adding a new server domain to the Next.js app (zod contract, Prisma model + RLS migration, service, Route Handler or Server Action, tests). Use whenever adding a new resource, endpoint group or domain to the server (parties, invoices, expenses, bank accounts, VAT...).
---

# Adding a server domain

Everything lives in `comptaty/`. There is no separate backend: the server is Route Handlers
(`src/app/api/**/route.ts`) and Server Actions, calling services.

For domain `<name>` (plural, kebab-case), in this order. **Steps 1 and 2 are merged and agreed by
the three developers before any screen work starts** — the contract comes first, always.

1. `src/lib/contracts/<name>.ts` — zod schemas: `create<Name>Schema`, `update<Name>Schema`,
   `<name>ResponseSchema`. Money fields are decimal **strings**:
   `z.string().regex(/^-?\d+(\.\d{1,2})?$/)` for amounts, `\d{1,3}` for quantities and unit
   prices. Export the inferred types. Error codes and the exact French messages from the spec live
   here too (or in `src/i18n/fr`).
2. `prisma/schema.prisma` — the model, with `entityId` (mapped to `entity_id`), `createdAt`,
   `updatedAt`, `createdBy`, `updatedBy`, `deletedAt`. Then use the `new-migration` skill: Prisma
   cannot write the RLS policy or the triggers.
3. `src/lib/services/<name>-service.ts` — business logic. Every write runs inside
   `withUser(userId, tx => …)` so the transaction sets `app.user_id` and the RLS policy resolves
   the caller's scope. Anything sensitive writes to `audit_event` **in the same transaction**.
   Money arithmetic goes to `src/lib/domain`, never inline.
   - No function takes an entity id purely to filter by it. Isolation comes from RLS: a row
     outside scope does not exist.
4. `src/app/api/<name>/route.ts` (or a Server Action) — thin. Parse with the shared zod schema,
   check the permission, call the service, return. Use the shared helper in `src/lib/http/route.ts`
   so every response carries the `{ code, message, details, trace_id }` envelope.
   - Permission check against the closed catalogue of 36 permissions. **The server is the judge**
     (`RG-ROL-001`) — never rely on the component having hidden the button.
5. Tests, next to the code:
   - a unit test for the service logic (Vitest),
   - an **integration test that entity A gets 404 — never 403 — on entity B's row**
     (`*.integration.test.ts`, run with `pnpm test:integration`),
   - property tests with fast-check for anything touching money.
6. List endpoints: cursor pagination (`?cursor=&limit=`, max 100), stable sort on `(key, id)`,
   filters named after the pills on the screen (`RG-CNV-050..052`).
7. `POST` routes that create an effect (validate, collect, credit, accept, generate) require an
   `Idempotency-Key` header; the response is replayed for 24 h (`RG-CNV-054`).
8. Errors use the single envelope. Codes are stable: `NOT_FOUND`, `PERMISSION_DENIED`,
   `VALIDATION_FAILED`, `CONFLICT`, `REAUTH_REQUIRED`, `RATE_LIMITED`, `GONE`. 422 for a broken
   business rule, 409 for a uniqueness clash.
9. From `comptaty/`: `pnpm typecheck && pnpm test`. Then run the `security-reviewer` subagent, and
   `ledger-auditor` if the domain touches money, documents or VAT.

## Never

- Never take `entityId` from the request body or a query parameter — it comes from the URL and is
  enforced by RLS; the user identity comes from the auth context.
- Never return 403 for something outside the caller's entities. 403 means "you can see this
  entity, you lack this permission".
- Never put business logic in a Route Handler or a Server Action, or money arithmetic anywhere but
  `src/lib/domain`.
- Never query Prisma outside `withUser()` for entity-scoped data — without `app.user_id` the RLS
  policy has nothing to resolve.
