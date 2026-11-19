import {useQueryClient, useMutation} from '@tanstack/react-query';
import { postsApi } from '@/services/api';
import type { PostId } from '@/types/post';
import { feedKeys } from './feedKeys';
import { updatePost, type FeedCache } from './feedCache';
import { postKeys } from './usePost';
import { commentKeys } from './useComments';

export const useAddComment = (postId: PostId) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({text}: {text: string}) => postsApi.createComment(postId, text),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: commentKeys.post(postId) }); // invalidate the comments cache for the post so that it will be refetched next time it's needed
            // update the comments_count of the post in the feed cache
            queryClient.setQueryData<FeedCache>(feedKeys.all, (old) =>
                old === undefined ? old : updatePost(old, postId, (post) => ({
                    ...post,
                    comments_count: (post.comments_count ?? 0) + 1
                })),
            );
            //invalidateQueries for postKeys.detail(postId), imported from './usePost'
            queryClient.invalidateQueries({ queryKey: postKeys.detail(postId) });
        },
    })
}