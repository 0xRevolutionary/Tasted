import {type Post, type PostId} from '@/types';
import {useMutation, useQueryClient, type InfiniteData} from '@tanstack/react-query';
import { postsApi, type DrfPaginatedList } from '@/services/api';
import { feedKeys } from './feedKeys';
import { postKeys } from './usePost';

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
        onSuccess: (result, { postId }) => {
          queryClient.setQueryData<FeedCache>(feedKeys.all, (old) =>
            old === undefined ? old : updatePost(old, postId, (post) => ({
                ...post,
                is_liked: result.is_liked,
                likes_count: result.likes_count
            })),
          );
          queryClient.invalidateQueries({ queryKey: postKeys.detail(postId) }); // flag the casche data as outdated so that it will be refetched next time it's needed
        },
    });
}
