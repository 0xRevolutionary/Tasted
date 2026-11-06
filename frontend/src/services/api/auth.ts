import type { AuthTokens } from '@/types';
import { apiClient } from './client';

export type LoginRequest = {
  readonly email: string;
  readonly password: string;
};

export type RestaurantRegistrationData = {
  readonly name: string;
  readonly slug: string | null;
  readonly description: string | null;
  readonly address: string | null;
  readonly city: string | null;
  readonly country: string | null;
  readonly phone: string | null;
  readonly email: string | null;
  readonly opening_hours: string | null;
};

export type RegisterRequest = {
  readonly username: string;
  readonly email: string;
  readonly password: string;
  readonly role: 'food_lover' | 'food_business';
  readonly restaurant?: RestaurantRegistrationData;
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

  createRestaurant(payload: RestaurantRegistrationData) {
    return requestBare(apiClient.post('/api/restaurant/create', payload));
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
