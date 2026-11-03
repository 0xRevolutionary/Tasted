/**
 * Authentication endpoints, owned by Users & Identity.
 *
 * Mirrors the actual users service endpoints (users/app/views.py:16-58):
 * - POST /api/register  -> { username, email, password, role }
 * - POST /api/login     -> { email, password }
 * - POST /api/token_refresh -> { refresh }
 *
 * Both endpoints return { refresh: string, access: string } (JWT pair) directly
 * at the response root (no envelope). Errors return { err: string } with
 * appropriate HTTP status.
 */

import type { AuthTokens } from '@/types';
import { apiClient } from './client';

export type LoginRequest = {
  readonly email: string;
  readonly password: string;
};

export type RegisterRequest = {
  readonly username: string;
  readonly email: string;
  readonly password: string;
  readonly role: 'food_lover' | 'restaurant';
};

/** Unwraps bare payload responses (current backend behavior). */
const requestBare = async <T>(request: Promise<import('axios').AxiosResponse<T>>): Promise<T> => {
  const response = await request;
  return response.data;
};

export const authApi = {
  login(credentials: LoginRequest) {
    return requestBare(apiClient.post<AuthTokens>('/api/user/login', credentials));
  },

  register(payload: RegisterRequest) {
    return requestBare(apiClient.post<AuthTokens>('/api/user/register', payload));
  },

  logout() {
    // JWT is stateless; client-side token clearing handles logout
    return Promise.resolve(null as null);
  },

  refresh(refreshToken: string) {
    return requestBare(
      apiClient.post<Partial<AuthTokens>>('/api/user/token_refresh', {
        refresh: refreshToken,
      }),
    );
  },
};
