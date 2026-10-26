/**
 * Users & Identity endpoints.
 *
 * PLACEHOLDER: see docs/engineering/architecture/communication.md:345-352.
 */

import type { ApiEnvelope, PageQuery, User, UserId } from '@/types';
import { apiClient, requestData } from './client';

export const usersApi = {
  getMe() {
    return requestData(apiClient.get<ApiEnvelope<User>>('/api/users/me'));
  },

  getUser(userId: UserId) {
    return requestData(apiClient.get<ApiEnvelope<User>>(`/api/users/${userId}`));
  },

  listUsers(query?: PageQuery) {
    return requestData(
      apiClient.get<ApiEnvelope<readonly User[]>>('/api/users', { params: query }),
    );
  },
};
