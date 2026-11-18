import {type PostId} from '@/types';
import {useMutation, useQueryClient} from '@tanstack/react-query';
import { postsApi } from '@/services/api';
import { feedKeys } from './feedKeys';
import { postKeys } from './usePost';
import { updatePost, type FeedCache } from './feedCache';


type ToggleLikeInput = {
  readonly postId: PostId;
  readonly isLiked: boolean;
}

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
