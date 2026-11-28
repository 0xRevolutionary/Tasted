import { useMutation, useQueryClient } from '@tanstack/react-query';

import { userKeys } from '@/features/users/hooks/useUserProfile';
import { postsApi } from '@/services/api';
import type { Post, PostId, UserId } from '@/types';
import type { FeedCache } from './feedCache';
import { feedKeys } from './feedKeys';
import { postKeys } from './usePost';

export const useDeletePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId }: { postId: PostId; authorId: UserId }) => postsApi.deletePost(postId),
    onSuccess: async (_, { postId, authorId }) => {
      const userPostsKey = userKeys.posts(authorId);

      await Promise.all([
        queryClient.cancelQueries({ queryKey: feedKeys.all }),
        queryClient.cancelQueries({ queryKey: userPostsKey }),
      ]);

      queryClient.setQueryData<FeedCache>(
        feedKeys.all,
        (feed) =>
          feed && {
            ...feed,
            pages: feed.pages.map((page) => ({
              ...page,
              results: page.results.filter((post) => post.id !== postId),
            })),
          },
      );
      queryClient.setQueryData<readonly Post[]>(userPostsKey, (posts) =>
        posts?.filter((post) => post.id !== postId),
      );
      queryClient.removeQueries({ queryKey: postKeys.detail(postId) });

      void queryClient.invalidateQueries({ queryKey: feedKeys.all });
      void queryClient.invalidateQueries({ queryKey: userPostsKey });
    },
  });
};
