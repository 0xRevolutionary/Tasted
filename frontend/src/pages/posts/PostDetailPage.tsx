import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { ErrorMessage } from '@/components/feedback';
import { PostCard, usePost } from '@/features/posts';
import { useUserProfile } from '@/features/users';
import type { Post } from '@/types';

const PostDetailContent = ({ post }: { post: Post }) => {
  const { customAvatarUrl, user } = useAuth();
  const { data: author } = useUserProfile(post.user_id);

  const isCurrentUsersPost = Boolean(user && post.user_id && post.user_id === user.id);

  return (
    <PostCard
      id={post.id}
      authorId={post.user_id}
      authorName={author?.username ?? 'Unknown user'}
      authorAvatarUrl={
        author?.avatarUrl || (isCurrentUsersPost ? customAvatarUrl || user?.avatarUrl : undefined)
      }
      photoUrl={post.photo_url ?? post.imageUrl ?? ''}
      caption={post.caption}
      rating={post.rating ?? undefined}
      restaurantId={post.restaurant_id}
      menuItemId={post.menu_item_id ?? undefined}
      isFollowing={author?.isFollowing ?? false}
    />
  );
};

export const PostDetailPage = () => {
  const { postId } = useParams<{ postId: string }>();
  const { data: post, error, isError, isPending, refetch } = usePost(postId);

  return (
    <div className="mx-auto flex w-full max-w-[520px] flex-col items-center gap-6 py-4 px-2">
      {/* Top back bar */}
      <div className="flex w-full max-w-[470px] items-center justify-between">
        <Link
          to={paths.profile}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1a1a1a] transition-opacity hover:opacity-70"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to profile</span>
        </Link>

        <span className="text-sm font-bold text-[#1a1a1a]">Post</span>
      </div>

      {isPending ? (
        <div className="w-full max-w-[470px] rounded-2xl border border-[#dbdbdb] bg-white p-8 text-center text-sm text-[#8e8e8e]">
          Loading post...
        </div>
      ) : null}

      {isError && error !== null ? (
        <div className="w-full max-w-[470px]">
          <ErrorMessage
            message={error.message}
            onRetry={() => {
              void refetch();
            }}
          />
        </div>
      ) : null}

      {post ? (
        <div className="flex w-full flex-col items-center gap-8">
          <PostDetailContent post={post} />
        </div>
      ) : null}

      {!isPending && !isError && !post ? (
        <div className="w-full max-w-[470px] rounded-2xl border border-[#dbdbdb] bg-white p-8 text-center text-sm text-[#8e8e8e]">
          Post not found.
        </div>
      ) : null}
    </div>
  );
};
