/**
 * Authentication endpoints, owned by Users & Identity.
 *
 * Mirrors the actual users service endpoints (users/app/views.py:16-58):
 * - POST /api/register  -> { username, email, password, role }
 * - POST /api/login     -> { email, password }
 * - POST /api/token_refresh -> { refresh }
 *
 * Both endpoints return { refresh: string, access: string } (JWT pair).
 * Errors return { err: string } with appropriate HTTP status.
 */

import type { ApiEnvelope, AuthTokens } from '@/types';
import { apiClient, requestData } from './client';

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

export const authApi = {
  login(credentials: LoginRequest) {
    return requestData(apiClient.post<ApiEnvelope<AuthTokens>>('/api/login', credentials));
  },

  register(payload: RegisterRequest) {
    return requestData(apiClient.post<ApiEnvelope<AuthTokens>>('/api/register', payload));
  },

  logout() {
    // JWT is stateless; client-side token clearing handles logout
    return Promise.resolve(null as null);
  },

  refresh(refreshToken: string) {
    return requestData(
      apiClient.post<ApiEnvelope<Partial<AuthTokens>>>('/api/token_refresh', {
        refresh: refreshToken,
      }),
    );
  },
};
