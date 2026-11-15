import {type Post, type PostId} from '@/types';
import {useMutation, useQueryClient, type InfiniteData} from '@tanstack/react-query';
import { postsApi, type DrfPaginatedList } from '@/services/api';
import { feedKeys } from './feedKeys';

type FeedCache = InfiniteData<DrfPaginatedList<Post>> // type to represent the cached data for the feed (an infinite list of posts)

type ToggleLikeInput = {
    readonly postId: PostId;
    readonly isLiked: boolean;
}

const updatePost = (cache: FeedCache, postId: PostId, update: (post: Post) => Post): FeedCache => ({
  ...cache,
  pages: cache.pages.map((page) => ({
    ...page,
    results: page.results.map((post) => (post.id === postId ? update(post) : post)),
  })),
});

export const useToggleLike = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: ({postId, isLiked}: ToggleLikeInput) =>
            isLiked ? postsApi.likePost(postId) : postsApi.unlikePost(postId),
        onMutate: async ({postId, isLiked}: ToggleLikeInput) => {
            await queryClient.cancelQueries({queryKey: feedKeys.all});
            const previous = queryClient.getQueryData<FeedCache>(feedKeys.all);
            queryClient.setQueryData<FeedCache>(feedKeys.all, (old) =>
                old === undefined ? old : updatePost(old, postId, (post) => ({
                    ...post,
                    is_liked: isLiked,
                    likes_count: Math.max(0, (post.likes_count ?? 0) + (isLiked ? 1 : -1)),
                })),
            );
            return { previous };
        },
        onError: (_error, _input, context) => {
          if (context?.previous !== undefined) {
            queryClient.setQueryData(feedKeys.all, context.previous);
          }
        },
        onSuccess: (result, { postId }) => {
          queryClient.setQueryData<FeedCache>(feedKeys.all, (old) =>
            old === undefined ? old : updatePost(old, postId, (post) => ({
                ...post,
                is_liked: result.is_liked,
                likes_count: result.likes_count
            })),
          );
        },
    });
}
