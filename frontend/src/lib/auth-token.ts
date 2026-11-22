/**
 * Cookie-backed storage for the access and refresh tokens.
 * Replaces localStorage token storage while remaining compatible with the
 * existing backend JSON token response and Authorization: Bearer header.
 */

const ACCESS_TOKEN_COOKIE = 'tasted_access_token';
const REFRESH_TOKEN_COOKIE = 'tasted_refresh_token';
const ONE_DAY_SECONDS = 60 * 60 * 24;
const SEVEN_DAYS_SECONDS = ONE_DAY_SECONDS * 7;

/** Refresh a little before expiry so a token cannot expire mid-request. */
const REFRESH_LEEWAY_SECONDS = 60;

const readCookie = (name: string): string | null => {
  if (typeof document === 'undefined') {
    return null;
  }
  const prefix = `${encodeURIComponent(name)}=`;
  const cookies = document.cookie ? document.cookie.split('; ') : [];
  for (const entry of cookies) {
    if (entry.startsWith(prefix)) {
      const value = decodeURIComponent(entry.slice(prefix.length));
      return value.length > 0 ? value : null;
    }
  }
  return null;
};

const writeCookie = (name: string, value: string, maxAgeSeconds: number): void => {
  if (typeof document === 'undefined') {
    return;
  }
  const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const secureFlag = isSecure ? '; Secure' : '';
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(
    value,
  )}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secureFlag}`;
};

const deleteCookie = (name: string): void => {
  if (typeof document === 'undefined') {
    return;
  }
  const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const secureFlag = isSecure ? '; Secure' : '';
  document.cookie = `${encodeURIComponent(name)}=; path=/; max-age=0; SameSite=Lax${secureFlag}`;
};

export const getAccessToken = (): string | null => readCookie(ACCESS_TOKEN_COOKIE);

export const getRefreshToken = (): string | null => readCookie(REFRESH_TOKEN_COOKIE);

/** Reads the `exp` claim from a JWT without verifying its signature. */
const readTokenExpiry = (token: string): number | null => {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) {
      return null;
    }
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64)) as { exp?: unknown };
    return typeof payload.exp === 'number' ? payload.exp : null;
  } catch {
    return null;
  }
};

/**
 * True when the access token is expired or close enough to expiry that it
 * could expire while a request is in flight. Callers should refresh before
 * sending the request instead of waiting for a 401 response.
 */
export const isAccessTokenExpiring = (leewaySeconds = REFRESH_LEEWAY_SECONDS): boolean => {
  const token = getAccessToken();
  if (token === null) {
    return false;
  }

  const expiry = readTokenExpiry(token);
  if (expiry === null) {
    return false;
  }

  return expiry * 1000 - Date.now() <= leewaySeconds * 1000;
};

export const setAuthTokens = (access: string, refresh?: string): void => {
  writeCookie(ACCESS_TOKEN_COOKIE, access, ONE_DAY_SECONDS);
  if (refresh !== undefined) {
    writeCookie(REFRESH_TOKEN_COOKIE, refresh, SEVEN_DAYS_SECONDS);
  }
};

export const clearAuthTokens = (): void => {
  deleteCookie(ACCESS_TOKEN_COOKIE);
  deleteCookie(REFRESH_TOKEN_COOKIE);
};

export const authTokenStore = {
  getAccess: getAccessToken,
  getRefresh: getRefreshToken,
  set: setAuthTokens,
  clear: clearAuthTokens,
} as const;
