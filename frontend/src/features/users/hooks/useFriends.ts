import { useAuth } from '@/app/providers/AuthProvider';
import { userKeys } from '@/features/users/hooks/useUserProfile';
import { getAccessToken } from '@/lib/auth-token';
import { usersApi, type ApiError } from '@/services/api';
import type { Friend, UserId } from '@/types';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';

export type UseFriendsResult = UseQueryResult<readonly Friend[], ApiError>;

/**
 * Fetches the mutual follows (friends) of a user. Passing `'me'` or omitting
 * `userId` resolves to the authenticated user.
 */
export const useFriends = (userId?: UserId): UseFriendsResult => {
  const { user: authUser } = useAuth();
  const isSelf = userId === undefined || userId === 'me' || userId === authUser?.id;
  const targetId = isSelf ? authUser?.id : userId;
  const resolvedTargetId = targetId ?? 'unknown';
  const hasToken = getAccessToken() !== null;

  return useQuery<readonly Friend[], ApiError>({
    queryKey: userKeys.friends(isSelf ? 'me' : resolvedTargetId),
    queryFn: () => usersApi.getFriends(resolvedTargetId),
    enabled: Boolean(targetId) && hasToken,
  });
};
