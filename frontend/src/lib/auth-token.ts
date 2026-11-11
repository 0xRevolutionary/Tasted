/**
 * Cookie-backed storage for the access and refresh tokens.
 * Replaces localStorage token storage while remaining compatible with the
 * existing backend JSON token response and Authorization: Bearer header.
 */

const ACCESS_TOKEN_COOKIE = 'tasted_access_token';
const REFRESH_TOKEN_COOKIE = 'tasted_refresh_token';
const ONE_DAY_SECONDS = 60 * 60 * 24;
const SEVEN_DAYS_SECONDS = ONE_DAY_SECONDS * 7;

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
  const isSecure =
    typeof window !== 'undefined' && window.location.protocol === 'https:';
  const secureFlag = isSecure ? '; Secure' : '';
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(
    value,
  )}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secureFlag}`;
};

const deleteCookie = (name: string): void => {
  if (typeof document === 'undefined') {
    return;
  }
  const isSecure =
    typeof window !== 'undefined' && window.location.protocol === 'https:';
  const secureFlag = isSecure ? '; Secure' : '';
  document.cookie = `${encodeURIComponent(
    name,
  )}=; path=/; max-age=0; SameSite=Lax${secureFlag}`;
};

export const getAccessToken = (): string | null => readCookie(ACCESS_TOKEN_COOKIE);

export const getRefreshToken = (): string | null => readCookie(REFRESH_TOKEN_COOKIE);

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
