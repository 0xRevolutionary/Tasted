import { useAuth } from '@/app/providers/AuthProvider';
import { userKeys } from '@/features/users/hooks/useUserProfile';
import { getAccessToken } from '@/lib/auth-token';
import { postsApi, type ApiError } from '@/services/api';
import type { Post, UserId } from '@/types';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';

export type UseUserPostsResult = UseQueryResult<readonly Post[], ApiError>;

/**
 * Fetches posts authored by the given user ID.
 */
export const useUserPosts = (userId?: UserId): UseUserPostsResult => {
  const { user: authUser } = useAuth();
  const resolvedUserId =
    userId === undefined || userId === 'me' ? (authUser?.id ?? 'me') : userId;
  const hasToken = getAccessToken() !== null;

  return useQuery<readonly Post[], ApiError>({
    queryKey: userKeys.posts(resolvedUserId),
    queryFn: () => postsApi.getUserPosts(resolvedUserId),
    enabled: resolvedUserId !== 'me' ? Boolean(resolvedUserId) : hasToken,
  });
};
