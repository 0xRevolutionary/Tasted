---
name: auth-session-review
description: Review authentication, sessions and account security in Comptaty — the single session door, 15-minute access / rotating refresh tokens, replay detection, the 2FA-pending state, re-authentication, rate limits, account enumeration, password reset, invitations, OAuth, and better-auth endpoints that could bypass our rules. Use for changes in src/lib/auth.ts, src/lib/session, src/lib/security, the (auth) pages, /api/auth, /api/session, invitations, 2FA, password or sign-up flows.
---

# Auth and session review

Spec: module 03 (`RG-SOC-*`), `V0-SOC-08`. Code map:

| Concern | Where |
|---|---|
| The one door to the session | `src/lib/session/current-session.ts` (`resolve`, `requireSession`, `sessionOrNull`, `currentSignIn`) — `no-direct-session.test.ts` forbids other `auth.api.getSession` calls |
| Lifetimes | `src/lib/domain/session-rules.ts`, constants in `src/lib/contracts/session-rules.ts` (15 min, 30 days, 60 s grace) |
| Rotation, replay | `src/lib/services/session-rotation.ts`, `src/lib/security/session-replay.ts` |
| Cookies | `src/lib/security/session-cookies.ts` |
| 2FA | `src/lib/services/mfa-challenge.ts`, `entity-mfa.ts`, `src/lib/security/totp.ts`, `second-factor-crypto.ts` |
| Re-auth | `src/lib/services/account-reauth.ts` (`requireFreshAuth`, `REAUTH_MINUTES`) |
| Rate limits | `src/lib/security/rate-limit.ts` (`SIGN_IN_RULE`, `REAUTH_RULE`, `MFA_*`…) |
| Invitations | `src/lib/security/invitation-token.ts` (hashed tokens) |
| better-auth config | `src/lib/auth.ts`, `src/app/api/auth/[...all]/route.ts` (16 KB body cap) |

## Checklist

**The door**
- [ ] No new path to a user id that skips `current-session.ts` (reading the cookie, decoding a
      token, calling better-auth directly).
- [ ] A sign-in with `mfaPending` reaches **no data**: pages go to A2, actions/handlers get `null`.
- [ ] Resolution order intact: replay check (`presentedAccessVerdict`) **before** better-auth, so a
      raced request never writes a cookie-clearing header.

**Tokens**
- [ ] Access 15 min, absolute 30 days, idle 7 days — enforced at read time *and* at renewal.
- [ ] Refresh token one-use; a token one generation behind within the grace joins; older = replay
      → that sign-in closed and journaled (`RG-SOC-021`), user sees « session fermée ».
- [ ] Cookies: `HttpOnly`, `Secure` in production, `SameSite`, no token in `localStorage`, URLs,
      logs or props. Refresh value server-signed (`verifyRefreshValue`).
- [ ] Sign-out and "revoke sessions" close the family, including a just-replaced token.

**2FA and re-auth**
- [ ] Pending is computed from live factors + the session's own proof only (never from dates the
      attacker could influence). Removing a factor closes unproved sessions.
- [ ] Sensitive operations (`CLAUDE.md` list: legal identity, disabling 2FA, revoking access,
      numbering, fiscal-year close, deactivation) require `requireFreshAuth`.
- [ ] TOTP secrets encrypted with a key outside the DB; recovery codes hashed, shown once, download
      `no-store` + `attachment`.
- [ ] No "remember this device for 30 days" (`DECISIONS.md` / design review 12/11/2026).

**Brute force and enumeration**
- [ ] Every guessable input is rate-limited: password, TOTP, recovery code, e-mail code, invitation
      token, reset token. Limits keyed by account **and** by IP bucket (`clientIp()`), and a Redis
      outage fails **closed** for sign-in (check `Decision.unavailable` handling).
- [ ] Identical message and similar timing whether the e-mail exists or not (A1, reset, sign-up).
      `ECR-A1` wording is fixed by `DECISIONS.md` (09/11/2026).
- [ ] Argon2id, 12+ chars, common-password list (`auth-password.ts`).

**Tokens in links (invitation, reset, portal)**
- [ ] Random ≥ 128 bits, stored **hashed**, single use, expiry enforced, compared after hashing.
- [ ] The token never reaches logs: `onRequestError` and `route()` log the route pattern /
      `loggablePath`, not the raw path.
- [ ] Accepting an invitation while signed in as someone else: the invitation binds to its e-mail,
      not to the current session.

**better-auth surface**
- [ ] Every endpoint under `/api/auth/**` that changes the account on the cookie alone (change
      e-mail, change password, link account, delete user, update user) is disabled or routed
      through our re-auth and rules (`src/lib/auth.ts` lists them — a new plugin can add more).
- [ ] `baseURL` pinned; OAuth `state` / callback URLs on our origin only; no wildcard
      `trustedOrigins`.

## Tests that must exist
Signed out / pending 2FA / stale / expired / replayed session against the changed endpoint; rate
limit reached → 429 with `Retry-After`; enumeration pair (known vs unknown e-mail) gives the same
response body.
