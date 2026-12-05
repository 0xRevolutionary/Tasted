---
name: security-bugs
description: Hunt Next.js 16 / React 19 Server Components vulnerabilities in Comptaty — unauthenticated or under-validated Server Actions, proxy (middleware) authorization bypasses, Route Handlers without the route() wrapper, RSC props leaking server data to the browser, cross-user caching, open redirects, XSS sinks, CSRF on cookie-authenticated mutations, and RSC/Flight protocol advisories. Use for any security task on pages, layouts, route.ts, "use server" files, proxy.ts, next.config.ts or client components.
---

# Next.js 16 / RSC security checklist

Read `comptaty/CLAUDE.md` § "Server and client components" first. Read the matching guide in
`node_modules/next/dist/docs/` before judging a Next API from memory — v16 differs (e.g.
`middleware.ts` is now `proxy.ts` and runs on Node; `params` / `searchParams` are Promises).

## 1. Server Actions are public POST endpoints

Every exported async function of a `"use server"` file (`src/lib/actions/*.ts`) can be called by
anyone with its action id, with **any** arguments — TypeScript types are erased, the form that
calls it is irrelevant. For each export check, in this order:

- [ ] Arguments typed `unknown` and parsed with zod (ids with `z.uuid()`), never trusted as typed.
- [ ] `sessionOrNull()` (from `src/lib/session/current-session.ts`) — never a user id, role or
      entity from the arguments. `null` → refuse.
- [ ] The **service** decides the permission (`requireEntityPermission` / `requireEntityOwner` inside
      `withUser`), not the action and never the component that hides the button.
- [ ] Sensitive actions require a fresh re-authentication (`requireFreshAuth`, `account-reauth.ts`)
      and the entity's 2FA policy (`requireEntityMfa`).
- [ ] Rate-limited when it can be brute-forced or spammed (`src/lib/security/rate-limit.ts` rules).
- [ ] Returns a small result object with French text from `src/i18n/fr`; never throws a raw error
      or returns a DB row.
- [ ] Not a carrier for large bodies: an action POST passes through `proxy.ts` (10 MB buffer) and
      Next's own action body limit. Uploads belong in an `/api` Route Handler.
- [ ] Values bound with `.bind()` or closed over are encrypted by Next, but still re-validated.
      With several app instances, they must share `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`.
- [ ] Exported helpers that are *not* meant as actions do not live in a `"use server"` file.

**Attack test:** call the action directly with a foreign `entityId`, a malformed id, a signed-out
session and a session still owing its 2FA code — expect "not found" / unauthenticated, no write.

## 2. Proxy is not a security boundary

- `src/proxy.ts` only copies the path into `PATH_HEADER`. Keep it that way: **no auth decision
  in the proxy**. Matchers silently skip paths (`/api/*`, files), and Server Actions ride on page
  paths (docs: proxy.md § "Execution order").
- Header-based bypasses are a real class (CVE-2025-29927, `x-middleware-subrequest`): any check
  that a request header can switch off is a finding.
- Any header the proxy sets must be **overwritten**, never appended, so a client cannot forge it.

## 3. Route Handlers

- [ ] Wrapped in `route()` (`src/lib/http/route.ts`): Origin check on mutations, the error
      envelope, no stack traces. A handler outside `route()` needs a written reason.
- [ ] `assertBodySize()` **before** `req.json()` / `req.formData()` — Content-Length required.
- [ ] `requireUser(req)` (or `sessionOrNull(req.headers)`) — passing `req.headers` matters: it is
      how the session layer knows it may renew inline.
- [ ] Every non-GET is a mutation needing the Origin check; a GET must never mutate (it is
      CSRF-able via `<img src>` and prefetch).
- [ ] Responses carrying private data set `Cache-Control: no-store` / `private`.
- [ ] Dev-only routes gated by `devRoutesEnabled()` (needs `ENABLE_DEV_ROUTES=1` **and** non-prod).

## 4. RSC data exposure

Everything a server component passes to a client component is serialised into the HTML/Flight
payload and readable in the browser.

- [ ] Props are mapped DTOs (`toPipelineRow`, `toFormValues` style) — never a Prisma row, never
      `include: {...}` passed through. Look for `password`, `hash`, `token`, `secret`, `totp`,
      `rib`, `cin`, other parties' `ice`, other people's `userId`s.
- [ ] No server-only module imported from a `"use client"` file (build fails if it has
      `import "server-only"` — check new modules have it).
- [ ] `generateMetadata` and `error.tsx` never echo private data or error messages (production
      sends only the `digest`; `onRequestError` logs the route pattern, not the path).
- [ ] Optional hardening for very sensitive objects: React taint APIs
      (`experimental_taintObjectReference`, needs `experimental.taint` in `next.config.ts`).

## 5. Caching across users

- React `cache()` is per request — safe (`loadEntityContext`, `currentResolution`).
- `"use cache"`, `unstable_cache`, `fetch` caching and route `revalidate` are **cross-request**:
  any user- or entity-specific data inside them must be keyed by everything that scopes it, and
  RLS-scoped reads must never be cached outside the transaction that set `app.user_id`.
- Pages reading `headers()` / `cookies()` are dynamic; a page made static by refactoring away
  that read can freeze one user's view for everyone.

## 6. Redirects, URLs, headers

- [ ] `redirect()` targets built from input go through `safeReturnPath()` (relative, ours).
- [ ] Absolute URLs (mail links, OAuth callbacks) come from configuration (`src/lib/http/app-url.ts`,
      `BETTER_AUTH_URL`), never from `Host` / `X-Forwarded-Host`.
- [ ] Client IP only through `clientIp()` (trusted proxy count), never the first `x-forwarded-for`.
- [ ] `searchParams` parsed with zod before use (`audienceSchema.parse(...)` on `/`).

## 7. XSS and the CSP

- `dangerouslySetInnerHTML` is a finding unless the input is ours and static.
- `href={userValue}` allows `javascript:` URLs — validate the scheme.
- The CSP in `next.config.ts` still has `script-src 'unsafe-inline'`, so it does not contain an
  XSS. Do not weaken it further (`unsafe-eval` in production, external origins → `blocker:morocco`).

## 8. Framework advisories

- RSC/Flight deserialisation is attack surface: CVE-2025-55182 ("React2Shell", pre-auth RCE
  through Server Function endpoints) and the December 2025 follow-up DoS / source-exposure
  advisories. Every `next`, `react`, `react-dom` bump is a security change; a downgrade or a
  floating range is a finding.
- `pnpm audit --prod` — report high/critical advisories on runtime dependencies.
