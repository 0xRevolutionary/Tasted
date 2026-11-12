import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { postsApi, type ApiError } from '@/services/api';
import type { Post, PostId } from '@/types';

export const postKeys = {
  all: ['posts'] as const,
  detail: (postId: PostId) => ['posts', 'detail', postId] as const,
};

export const usePost = (postId?: PostId): UseQueryResult<Post, ApiError> =>
  useQuery<Post, ApiError>({
    queryKey: postKeys.detail(postId ?? 'unknown'),
    queryFn: () => postsApi.getPost(postId as PostId),
    enabled: Boolean(postId),
  });
