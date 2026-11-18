import type {PostId} from '@/types/post';
import type {UserId} from '@/types/user';

export type CommentId = string;

export type PostComment = {
  readonly id: CommentId;
  readonly post_id: PostId;
  readonly user_id: UserId;
  readonly text: string;
  readonly created_at: string;
  readonly updated_at: string;
};