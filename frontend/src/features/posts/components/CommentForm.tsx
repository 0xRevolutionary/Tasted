import { useState, type FormEvent } from 'react';
import { Button, Input } from '@/components/ui';
import type { PostId } from '@/types';
import { useAddComment } from '../hooks/useAddComment';

const MAX_COMMENT_LENGTH = 200;

export const CommentForm = ({ postId }: { postId: PostId }) => {
  const [commentText, setCommentText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const addComment = useAddComment(postId);

  const trimmed = commentText.trim();
  const canSubmit = trimmed !== '' && !addComment.isPending;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;

    setErrorMessage(null);
    addComment.mutate(
      { text: trimmed },
      {
        onSuccess: () => setCommentText(''),
        onError: (error) =>
          setErrorMessage(error.message || 'Could not add the comment. Please try again.'),
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="border-b border-border-primary p-3">
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <Input
            value={commentText}
            onChange={(event) => setCommentText(event.target.value)}
            placeholder="Write a comment..."
            aria-label="Add a comment"
            maxLength={MAX_COMMENT_LENGTH}
          />
        </div>
        <Button type="submit" size="sm" loading={addComment.isPending} disabled={!canSubmit}>
          Post
        </Button>
      </div>

      {errorMessage ? (
        <p role="alert" className="mt-2 text-m text-content-negative">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
};