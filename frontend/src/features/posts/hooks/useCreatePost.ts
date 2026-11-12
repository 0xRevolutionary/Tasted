import {
  useMutation,
  useQueryClient,
  type UseMutationResult,
} from '@tanstack/react-query';

import { userKeys } from '@/features/users/hooks/useUserProfile';
import { postsApi, type ApiError, type CreatePostRequest } from '@/services/api';
import type { Post, UserId } from '@/types';

export const useCreatePost = (
  userId?: UserId,
): UseMutationResult<Post, ApiError, CreatePostRequest> => {
  const queryClient = useQueryClient();

  return useMutation<Post, ApiError, CreatePostRequest>({
    mutationFn: postsApi.createPost,
    onSuccess: (post) => {
      if (userId === undefined) {
        return;
      }

      queryClient.setQueryData<readonly Post[]>(
        userKeys.posts(userId),
        (previous) => [post, ...(previous ?? [])],
      );
      void queryClient.invalidateQueries({
        queryKey: userKeys.posts(userId),
      });
    },
  });
};
