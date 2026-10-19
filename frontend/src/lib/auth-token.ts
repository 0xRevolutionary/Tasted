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

const STORAGE_KEY = 'tasted.access-token';

export const authTokenStore = {
  get: (): string | null => localStorage.getItem(STORAGE_KEY),
  set: (accessToken: string): void => localStorage.setItem(STORAGE_KEY, accessToken),
  clear: (): void => localStorage.removeItem(STORAGE_KEY),
};

/** Read side used by the Axios request interceptor. */
export const getAccessToken = (): string | null => authTokenStore.get();
