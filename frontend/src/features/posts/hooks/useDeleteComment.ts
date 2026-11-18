import {useMutation, useQueryClient} from '@tanstack/react-query';
import { postsApi } from '@/services/api';
import { feedKeys } from './feedKeys';
import { postKeys } from './usePost';
import { commentKeys } from './useComments';
import { updatePost, type FeedCache } from './feedCache';
import type { PostId } from '@/types/post';
import type {CommentId} from '@/types/comment';


export const useDeleteComment = (postId: PostId) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (commentId: CommentId) => postsApi.deleteComment(commentId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: commentKeys.post(postId) }); // invalidate the comments cache for the post so that it will be refetched next time it's needed
            // update the comments_count of the post in the feed cache
            queryClient.setQueryData<FeedCache>(feedKeys.all, (old) =>
                old === undefined ? old : updatePost(old, postId, (post) => ({
                    ...post,
                    comments_count: Math.max((post.comments_count ?? 1) - 1, 0)
                })),
            );
            //invalidateQueries for postKeys.detail(postId), imported from './usePost'
            queryClient.invalidateQueries({ queryKey: postKeys.detail(postId) });
        },
    })
}