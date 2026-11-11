import { useAuth } from '@/app/providers/AuthProvider';
import { usersApi, type ApiError } from '@/services/api';
import type { User, UserProfileUpdate } from '@/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { userKeys } from './useUserProfile';

/**
 * Updates the signed-in user's username, email, or bio and keeps both the
 * auth context and the cached profile in sync.
 */
export const useUpdateUserProfile = () => {
  const { updateUser } = useAuth();
  const queryClient = useQueryClient();

  return useMutation<{ readonly status?: string }, ApiError, UserProfileUpdate>({
    mutationFn: (updates) => usersApi.updateMe(updates),
    onSuccess: (_response, updates) => {
      updateUser(updates);
      queryClient.setQueryData<User>(userKeys.me(), (current) =>
        current !== undefined ? { ...current, ...updates } : current,
      );
    },
  });
};
