/**
 * Users & Identity endpoints.
 *
 * PLACEHOLDER: see docs/engineering/architecture/communication.md:345-352.
 * The running users service returns bare payloads (no envelope) for auth-related
 * endpoints and uses a `{ "err": "..." }` error format.
 */

import type { ApiEnvelope, PageQuery, User, UserId } from '@/types';
import { apiClient, requestData } from './client';
import { getAccessToken } from '@/lib/auth-token';

/** Decode JWT payload (base64url middle segment) without verification. */
const decodeJwtPayload = <T>(token: string): T | null => {
  try {
    const parts = token.split('.');
    const base64Url = parts[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${('00' + c.charCodeAt(0).toString(16)).slice(-2)}`)
        .join(''),
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

/** Unwraps bare payload responses (current backend behavior for users endpoints). */
const requestBare = async <T>(request: Promise<import('axios').AxiosResponse<T>>): Promise<T> => {
  const response = await request;
  return response.data;
};

type BackendUser = {
  readonly id: UserId;
  readonly username: string;
  readonly role: string;
  readonly email: string;
  readonly bio: string;
  readonly avatar_url: string;
  readonly follower_count: number;
  readonly price_range: readonly number[];
  readonly language: readonly string[];
  readonly cuisine: readonly string[];
};

const mapBackendUser = (u: BackendUser): User => ({
  id: u.id,
  username: u.username,
  email: u.email,
  role: u.role as User['role'],
  bio: u.bio,
  avatarUrl: u.avatar_url,
  followerCount: u.follower_count,
  priceRange: u.price_range,
  language: u.language,
  cuisine: u.cuisine,
});

export const usersApi = {
  getMe() {
    const accessToken = getAccessToken();
    if (!accessToken) {
      return Promise.reject(new Error('No access token'));
    }
    const payload = decodeJwtPayload<{ user_id: UserId }>(accessToken);
    if (!payload?.user_id) {
      return Promise.reject(new Error('Invalid token payload'));
    }
    return this.getUser(payload.user_id);
  },

  getUser(userId: UserId) {
    return requestBare(
      apiClient.get<BackendUser>('/api/getUserById', { params: { user_id: userId } }),
    ).then(mapBackendUser);
  },

  listUsers(query?: PageQuery) {
    return requestData(
      apiClient.get<ApiEnvelope<readonly User[]>>('/api/users', { params: query }),
    );
  },
};
