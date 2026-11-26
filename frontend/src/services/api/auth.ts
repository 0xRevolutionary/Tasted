import type { AxiosResponse } from 'axios';

import type { AuthTokens, UserAccountType } from '@/types';
import { apiClient } from './client';

type LoginRequest = {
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

type RegisterRequest = {
  readonly username: string;
  readonly email: string;
  readonly password: string;
  readonly role: UserAccountType;
  readonly restaurant?: RestaurantRegistrationData;
};

const requestBare = async <T>(request: Promise<AxiosResponse<T>>): Promise<T> => {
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
};
