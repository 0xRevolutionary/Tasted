/**
 * Users & Identity endpoints.
 *
 * PLACEHOLDER: see docs/engineering/architecture/communication.md:345-352.
 * The running users service returns bare payloads (no envelope) for auth-related
 * endpoints and uses a `{ "err": "..." }` error format.
 */

import { getAccessToken } from '@/lib/auth-token';
import { MAX_AVATAR_SIZE_BYTES, validateImageSize } from '@/lib/image-upload';
import type { ApiEnvelope, Friend, PageQuery, User, UserId, UserProfileUpdate } from '@/types';
import { apiClient, requestData } from './client';

/** Decode JWT payload (base64url middle segment) without verification. */
const decodeJwtPayload = <T>(token: string): T | null => {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) {
      return null;
    }
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${('00' + c.charCodeAt(0).toString(16)).slice(-2)}`)
        .join(''),
    );
    return JSON.parse(jsonPayload) as T;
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
  readonly id?: UserId;
  readonly username?: string;
  readonly role?: string;
  readonly email?: string;
  readonly bio?: string;
  readonly avatar_url?: string;
  readonly follower_count?: number;
  readonly friend_count?: number;
  readonly is_following?: boolean;
  readonly price_range?: readonly number[];
  readonly language?: readonly string[];
  readonly cuisine?: readonly string[];
};

const mapBackendUser = (u: BackendUser, requestedId: UserId): User => {
  if (
    typeof u !== 'object' ||
    u === null ||
    typeof u.username !== 'string' ||
    u.username.trim().length === 0
  ) {
    throw new Error('Invalid user profile payload');
  }

  return {
    id: u.id ?? requestedId,
    username: u.username,
    email: typeof u.email === 'string' ? u.email : '',
    role: (u.role as User['role']) ?? 'food_lover',
    bio: u.bio ?? '',
    avatarUrl: u.avatar_url ?? '',
    followerCount: typeof u.follower_count === 'number' ? u.follower_count : 0,
    friendCount: typeof u.friend_count === 'number' ? u.friend_count : 0,
    isFollowing: u.is_following === true,
    priceRange: Array.isArray(u.price_range) ? u.price_range : [],
    language: Array.isArray(u.language) ? u.language : [],
    cuisine: Array.isArray(u.cuisine) ? u.cuisine : [],
  };
};

type BackendFriend = {
  readonly id?: UserId;
  readonly username?: string;
  readonly role?: string;
  readonly bio?: string;
  readonly avatar_url?: string;
};

const mapBackendFriend = (friend: BackendFriend): Friend => {
  if (
    typeof friend.id !== 'string' ||
    typeof friend.username !== 'string' ||
    friend.username.trim().length === 0
  ) {
    throw new Error('Invalid friend payload');
  }

  return {
    id: friend.id,
    username: friend.username,
    role: (friend.role as Friend['role']) ?? 'food_lover',
    bio: friend.bio ?? '',
    avatarUrl: friend.avatar_url ?? '',
  };
};

export type ChangePasswordRequest = {
  readonly oldPassword: string;
  readonly newPassword: string;
};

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

  updateMe(updates: UserProfileUpdate) {
    return requestBare(
      apiClient.put<{ readonly status?: string }>('/api/user/updateUserInfo', updates),
    );
  },

  changePassword({ oldPassword, newPassword }: ChangePasswordRequest) {
    return requestBare(
      apiClient.put<{ readonly status?: string }>('/api/user/changeUserPass', {
        old_password: oldPassword,
        new_password: newPassword,
      }),
    );
  },

  getUser(userId: UserId) {
    if (!userId || userId === 'me') {
      return Promise.reject(new Error('A valid user ID is required'));
    }
    return requestBare(
      apiClient.get<BackendUser>('/api/user/getUserById', { params: { user_id: userId } }),
    ).then((data) => mapBackendUser(data, userId));
  },

  getFriends(userId: UserId) {
    if (!userId || userId === 'me') {
      return Promise.reject(new Error('A valid user ID is required'));
    }
    return requestBare(
      apiClient.get<readonly BackendFriend[]>('/api/user/getFriends', {
        params: { user_id: userId },
      }),
    ).then((friends) => friends.map(mapBackendFriend));
  },

  follow(userId: UserId) {
    return requestBare(
      apiClient.post<{ readonly status?: string }>('/api/user/follow', { followed_id: userId }),
    );
  },

  unfollow(userId: UserId) {
    return requestBare(
      apiClient.post<{ readonly status?: string }>('/api/user/unfollow', { followed_id: userId }),
    );
  },

  async getIdByUsername(username: string): Promise<UserId> {
    const data = await requestBare(
      apiClient.get<{ readonly id: UserId }>('/api/user/getIdByUsername', { params: { username } }),
    );
    return data.id;
  },

  listUsers(query?: PageQuery) {
    return requestData(
      apiClient.get<ApiEnvelope<readonly User[]>>('/api/user/getUsers', { params: query }),
    );
  },

  async uploadAvatar(userId: UserId, file: File) {
    const validationError = validateImageSize(file, MAX_AVATAR_SIZE_BYTES);
    if (validationError !== null) {
      throw new Error(validationError);
    }

    const formData = new FormData();
    formData.append('user_id', userId);
    formData.append('avatar_pic', file);
    return requestBare(
      apiClient.post<{ readonly status?: string }>('/upload/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    );
  },

  sendHeartbeat() {
    return requestBare(
      apiClient.post<{ readonly status: 'updated' }>('/api/user/heartbeat'),
    );
  },

  getPresence(username: string) {
    return requestBare(
      apiClient.get<{ readonly status: 'online' | 'offline' }>('/api/user/heartbeat', {params: { username }})
    );
  },
};
