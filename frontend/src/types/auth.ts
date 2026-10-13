/**
 * Credential payload returned by the authentication endpoints.
 *
 * PLACEHOLDER: the docs leave the transport undecided
 * (docs/engineering/architecture/communication.md:292). This mirrors the JWT
 * response the users service actually returns (users/app/views.py:37,51):
 * `{ "refresh": "...", "access": "..." }`.
 */

export type AuthTokens = {
  readonly access: string;
  readonly refresh: string;
};
