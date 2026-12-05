---
name: tenant-isolation-review
description: Deep review of multi-tenant isolation in Comptaty's PostgreSQL + Prisma layer — FORCE RLS, accessible_entities() policies, USING vs WITH CHECK, permissive policy widening, SECURITY DEFINER functions, views, foreign keys that bypass RLS, TRUNCATE, Prisma calls outside withUser, existence oracles, and the 404-never-403 rule. Use for any migration, schema change, new table, raw SQL, service query, withUser/withBackoffice change, or when asked whether one client company could see another's books.
---

# Tenant isolation review

The worst bug in Comptaty is one company seeing another's books. Rule 4 of `CLAUDE.md` is the
law; this skill is how to attack it. Pair with `new-migration` when writing, use this when reviewing.

## The model you are checking against

- One DB user, **owner of every table** (Clever Cloud). An owner ignores RLS unless the table is
  `FORCE ROW LEVEL SECURITY` → missing `FORCE` = CRITICAL.
- `withUser(userId, fn)` (`src/lib/db/with-user.ts`) opens a transaction and runs
  `set_config('app.user_id', …, true)` — transaction-local, so it survives a pooler.
- Policies resolve scope through `accessible_entities()`, fed by the `access_scope` / `team_scope`
  index tables (no RLS by design, written only by triggers).
- `src/lib/db/rls-registry.ts` classifies **every** table (`entity`, `entity_root`, `user`, `team`,
  `index`, `global`, `system`); `rls-registry.integration.test.ts` compares it to the live catalogue.
- `assertDatabaseRoleIsSafe()` refuses to boot on a role that can bypass RLS.

## Checklist — migration

- [ ] New table registered in `RLS_REGISTRY` with the right scope. `global` tables must carry no
      `entity_id` and no client data.
- [ ] `ENABLE` **and** `FORCE ROW LEVEL SECURITY`, in the same migration as `CREATE TABLE`.
- [ ] Policy covers **every command**. `FOR ALL USING (...)` reuses `USING` as `WITH CHECK`; a
      separate `FOR INSERT` / `FOR UPDATE` policy without `WITH CHECK` lets a caller write a row
      into an entity they cannot see, or move a row there by updating `entity_id`.
- [ ] **Permissive policies OR together.** A second permissive policy (a backoffice read, a
      portal read) widens the first; check its condition alone is safe. Use `AS RESTRICTIVE` to
      narrow.
- [ ] **Foreign keys bypass RLS.** The FK check runs without policies, so a row can reference
      another entity's `party_id`, `document_id`… Either a composite FK `(entity_id, x_id)` →
      `(entity_id, id)`, or a `WITH CHECK` / trigger proving the target is in the same entity.
      An FK violation message is also an existence oracle.
- [ ] **Views run as their owner** → they bypass RLS unless `WITH (security_invoker = true)`.
      Materialized views have no RLS at all.
- [ ] `SECURITY DEFINER` functions: `SET search_path = pg_catalog, public` pinned, no dynamic SQL
      on arguments, return only what the caller may see, `REVOKE EXECUTE … FROM PUBLIC` where not
      meant to be callable. A definer trigger function bypasses RLS on what it touches.
- [ ] `TRUNCATE` ignores RLS: business tables need the guard trigger or `REVOKE TRUNCATE`.
- [ ] Unique constraints spanning entities (e.g. a global unique on a document number or ICE)
      leak existence through the conflict error. Scope uniques by `entity_id` unless the spec
      says otherwise (`ICE_TAKEN` at sign-up is a spec decision — check `DECISIONS.md`).
- [ ] Append-only tables (`audit_event`, frozen documents): `BEFORE UPDATE OR DELETE` trigger
      that raises — the trigger is the guarantee, `REVOKE` is not (we own the tables).
- [ ] Indexes on `entity_id` and on every FK (policies run on every row read).
- [ ] Never `DISABLE ROW LEVEL SECURITY`, `NO FORCE`, `BYPASSRLS`, `SET ROLE`, `SET SESSION
      AUTHORIZATION` in a migration or at runtime.

## Checklist — application code

- [ ] Every business read/write runs inside `withUser` or `withBackoffice`. A bare `prisma.x.*`
      call (sweep: `grep -rnE 'prisma\.[a-zA-Z]+\.(find|create|update|delete|upsert|count)' src/lib`)
      is allowed only on `global` / better-auth tables, with a comment saying why.
- [ ] No work after the transaction that relies on its scope (returned lazy promises, a second
      query on `prisma` instead of `tx`).
- [ ] `$queryRaw` tagged templates only; `$queryRawUnsafe` / `Prisma.raw` on input = CRITICAL.
- [ ] The entity id comes from the URL segment and is **only a candidate**: RLS decides. Taking
      it from a body, header or query string to *widen* scope = CRITICAL.
- [ ] Services still filter by the caller (defense in depth), but never use an entity filter as
      the only isolation.
- [ ] Not visible → `DomainError("NOT_FOUND")` → 404. `FORBIDDEN` (403) only after the entity is
      proven visible and a permission is missing (`requireEntityPermission`).
- [ ] Existence oracles: different timing, error text, counts, pagination cursors, or ids in
      redirects between "doesn't exist" and "not yours" — all must look identical (ECR-A6).
- [ ] `withBackoffice(userId, allowed, …)` lists the minimum roles; Support is removed
      (`DECISIONS.md` 13/11/2026) — a new `support` grant is a finding.
- [ ] External accountants: a firm Admin sees own clients + dossiers shared with the firm, never
      a colleague's own clients; an Employé only opened dossiers (`DECISIONS.md` 03/11, 09/11).
- [ ] Worker jobs: a job carries ids, and the processor re-opens the scope (`withUser` of the
      actor, or an explicit system path reviewed here) — it never reads business tables unscoped.

## Tests that must exist

- Two entities, two users: read as A → zero rows of B, for every new table (`rls*.integration.test.ts`).
- Insert/update as A with B's `entity_id` or B's FK target → refused.
- Foreign id on every GET/PATCH/DELETE path → 404 (not 403, not 500).
- Registry test green (`pnpm test:integration`).

Report with `blocker:rls` / `blocker:migration` and the attack: user, entity, statement, result.
