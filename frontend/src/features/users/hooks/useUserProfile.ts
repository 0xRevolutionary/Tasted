import { useAuth } from '@/app/providers/AuthProvider';
import { getAccessToken } from '@/lib/auth-token';
import { usersApi, type ApiError } from '@/services/api';
import type { User, UserId } from '@/types';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';

export const userKeys = {
  all: ['users'] as const,
  me: () => ['users', 'me'] as const,
  detail: (userId: UserId) => ['users', 'detail', userId] as const,
  posts: (userId: UserId) => ['users', 'posts', userId] as const,
  friends: (userId: UserId) => ['users', 'friends', userId] as const,
};

export type UseUserProfileResult = UseQueryResult<User, ApiError>;

/**
 * Fetches a user profile by ID, or the authenticated user's profile when
 * `userId` is omitted or `'me'`.
 */
export const useUserProfile = (userId?: UserId): UseUserProfileResult => {
  const { user: authUser } = useAuth();
  const isSelf = userId === undefined || userId === 'me' || userId === authUser?.id;
  const targetId = isSelf ? (authUser?.id ?? 'me') : userId;
  const hasToken = getAccessToken() !== null;

  return useQuery<User, ApiError>({
    queryKey: isSelf ? userKeys.me() : userKeys.detail(targetId),
    queryFn: () => (isSelf ? usersApi.getMe() : usersApi.getUser(targetId)),
    initialData: isSelf && authUser !== null ? authUser : undefined,
    enabled: isSelf ? hasToken : Boolean(targetId && targetId !== 'me'),
  });
};
