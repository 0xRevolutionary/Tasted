import { useComments } from '../hooks/useComments';
import type { PostId } from '@/types/post';
import {SkeletonText} from '@/components/ui'
import { ErrorMessage } from '@/components/feedback';
import type { ReactNode } from 'react';
import { CommentForm } from './CommentForm';
import { CommentItem } from './CommentItem';
import { Button } from '@/components/ui/Button';
type CommentsSectionProps = {
    postId: PostId;
};


export const CommentsSection = ({ postId }: CommentsSectionProps) => {
    const { data, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage, isFetchNextPageError } = useComments(postId);

    let list: ReactNode;

    if (isPending) list = <SkeletonText lines={2} />;
    else if (isError && !data) list = <ErrorMessage message="Couldn't load comments." onRetry={() => void refetch()} />;
    else {
        const comments = data?.pages.flatMap((page) => page.results) ?? [];
        list  = comments.length === 0 ? <p className="p-4 text-center text-m text-content-tertiary">No comments yet.</p> :
            <>
                <ul className="max-h-80 divide-y divide-border-primary overflow-y-auto">
                    {comments.map((comment) => (
                        <CommentItem key={comment.id} comment={comment} postId={postId} />
                    ))}
                </ul>
                {hasNextPage ? (
                    <div className="border-t border-border-primary p-2 text-center">
                        {isFetchNextPageError ? (
                            <p role="alert" className="text-m text-content-negative">
                                Couldn't load more comments. Please try again.
                            </p>
                        ) : null}
                        <Button
                            variant="ghost"
                            size="sm"
                            loading={isFetchingNextPage}
                            onClick={() => void fetchNextPage()}
                        >
                            {isFetchNextPageError ? 'Retry loading comments' : 'Load more comments'}
                        </Button>
                    </div>
                ) : null}
            </>
    }
    return (
        <div className="w-full max-w-[470px] overflow-hidden rounded-2xl border border-border-primary bg-white">
            <CommentForm postId={postId} />
            {list}
        </div>
    );
};
