import { usersApi, type ApiError } from '@/services/api';
import type { User, UserId } from '@/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { userKeys } from './useUserProfile';

type FollowUserInput = {
  readonly userId: UserId;
  readonly follow: boolean;
};

/**
 * Follows or unfollows a user and keeps the cached profile in sync so the
 * profile button flips without an extra request.
 */
export const useFollowUser = () => {
  const queryClient = useQueryClient();

  return useMutation<{ readonly status?: string }, ApiError, FollowUserInput>({
    mutationFn: ({ userId, follow }) =>
      follow ? usersApi.follow(userId) : usersApi.unfollow(userId),
    onSuccess: (_response, { userId, follow }) => {
      queryClient.setQueryData<User>(userKeys.detail(userId), (current) =>
        current !== undefined ? { ...current, isFollowing: follow } : current,
      );
      void queryClient.invalidateQueries({ queryKey: userKeys.detail(userId) });
    },
  });
};
