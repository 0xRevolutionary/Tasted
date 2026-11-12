import { useMutation, type UseMutationResult } from '@tanstack/react-query';

import { postsApi, type ApiError, type CreatePostRequest } from '@/services/api';
import type { Post } from '@/types';

export const useCreatePost = (): UseMutationResult<
  Post,
  ApiError,
  CreatePostRequest
> =>
  useMutation<Post, ApiError, CreatePostRequest>({
    mutationFn: postsApi.createPost,
  });
