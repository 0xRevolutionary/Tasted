/**
 * Token-storage boundary
 * (docs/frontend/social-food-frontend-architecture-breakdown.md:7.6).
 *
 * Isolates token reads, writes and clearing behind `authTokenStore` and
 * `getAccessToken()` so no other module touches storage directly. The current
 * transport is a bearer token kept in localStorage; swapping the storage
 * mechanism (e.g. httpOnly cookies) only requires changing this module plus
 * the request interceptor in services/api/client.ts.
 *
 * localStorage is readable by any script running on the page — see the
 * architecture doc for the XSS trade-offs versus httpOnly cookies.
 */

const ACCESS_KEY = 'tasted.access-token';
const REFRESH_KEY = 'tasted.refresh-token';

export const authTokenStore = {
  getAccess: (): string | null => localStorage.getItem(ACCESS_KEY),
  getRefresh: (): string | null => localStorage.getItem(REFRESH_KEY),
  set: (accessToken: string, refreshToken: string): void => {
    localStorage.setItem(ACCESS_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, refreshToken);
  },
  clear: (): void => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

/** Read side used by the Axios request interceptor. */
export const getAccessToken = (): string | null => authTokenStore.getAccess();

/** Read side for the refresh token (used by authApi.refresh). */
export const getRefreshToken = (): string | null => authTokenStore.getRefresh();
