import { usersApi, type ApiError, type ChangePasswordRequest } from '@/services/api';
import { useMutation } from '@tanstack/react-query';

/** Changes the signed-in user's password via the users service. */
export const useChangePassword = () =>
  useMutation<{ readonly status?: string }, ApiError, ChangePasswordRequest>({
    mutationFn: (passwords) => usersApi.changePassword(passwords),
  });
