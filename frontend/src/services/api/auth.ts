/**
 * Authentication endpoints, owned by Users & Identity.
 *
 * PLACEHOLDER: only the paths are agreed
 * (docs/engineering/architecture/communication.md:339-344); request and response
 * bodies are not documented. The credential payload mirrors the users service
 * as it exists today (users/app/views.py:37,51). No login flow is built yet.
 */

import type { ApiEnvelope, AuthTokens } from '@/types';
import { apiClient, requestData } from './client';

export type LoginRequest = {
  readonly email: string;
  readonly password: string;
};

export type RegisterRequest = {
  readonly email: string;
  readonly password: string;
  readonly username: string;
};

export const authApi = {
  login(credentials: LoginRequest) {
    return requestData(apiClient.post<ApiEnvelope<AuthTokens>>('/api/auth/login', credentials));
  },

  register(payload: RegisterRequest) {
    return requestData(apiClient.post<ApiEnvelope<AuthTokens>>('/api/auth/register', payload));
  },

  logout() {
    return requestData(apiClient.post<ApiEnvelope<null>>('/api/auth/logout'));
  },

  refresh(refreshToken: string) {
    return requestData(
      apiClient.post<ApiEnvelope<Partial<AuthTokens>>>('/api/auth/refresh', {
        refresh: refreshToken,
      }),
    );
  },
};
