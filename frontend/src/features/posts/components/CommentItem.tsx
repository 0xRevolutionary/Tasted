import { Trash2 } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';
import { Avatar, Button, Icon } from '@/components/ui';
import { useUserProfile } from '@/features/users';
import type { PostComment, PostId } from '@/types';
import { useDeleteComment } from '../hooks/useDeleteComment';

type CommentItemProps = {
  readonly comment: PostComment;
  readonly postId: PostId;
};

export const CommentItem = ({ comment, postId }: CommentItemProps) => {
  const { data: author } = useUserProfile(comment.user_id);
  const { user } = useAuth();
  const deleteComment = useDeleteComment(postId);

  const isMine = user?.id === comment.user_id;
  const authorName = author?.username ?? 'Someone';

  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <Avatar size="sm" src={author?.avatarUrl || undefined} name={authorName} />

      <p className="min-w-0 flex-1 break-words text-m text-content-primary">
        <span className="font-semibold">{authorName}</span> {comment.text}
      </p>

      {isMine ? (
        <Button
          variant="ghost"
          size="sm"
          aria-label="Delete comment"
          disabled={deleteComment.isPending}
          onClick={() => deleteComment.mutate(comment.id)}
        >
          <Icon icon={Trash2} size="sm" />
        </Button>
      ) : null}
    </li>
  );
};