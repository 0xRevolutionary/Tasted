import type { PostId } from '@/types/post';
import {useInfiniteQuery} from '@tanstack/react-query';
import { postsApi } from '@/services/api/posts';


export const commentKeys = {
  all: ['comments'] as const,
  post: (postId: PostId) => ['comments', postId] as const,
};

export const useComments = (postId: PostId) =>
  useInfiniteQuery({
    queryKey: commentKeys.post(postId),
    queryFn: ({pageParam}) => postsApi.getCommentsPage(postId, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => (lastPage.next ? pages.length + 1 : undefined),
  });