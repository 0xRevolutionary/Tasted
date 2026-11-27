import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { ErrorMessage } from '@/components/feedback';
import { useCreateOrder } from '@/features/orders';
import { PostCard, usePost } from '@/features/posts';
import { useUserProfile } from '@/features/users';
import type { MenuItemId, Post, RestaurantId } from '@/types';
import { CommentsSection } from '@/features/posts/components/CommentsSection';

const PostDetailContent = ({ post }: { post: Post }) => {
  const navigate = useNavigate();
  const { customAvatarUrl, user } = useAuth();
  const { data: author } = useUserProfile(post.user_id);
  const createOrder = useCreateOrder();
  const [orderMessage, setOrderMessage] = useState<{
    readonly kind: 'success' | 'error';
    readonly text: string;
  } | null>(null);

  const isCurrentUsersPost = Boolean(user && post.user_id && post.user_id === user.id);

  const handleOrder = (_postId: string, restaurantId: RestaurantId, menuItemId: MenuItemId) => {
    setOrderMessage(null);
    createOrder.mutate(
      { restaurantId, menuItemId },
      {
        onSuccess: () => {
          setOrderMessage({
            kind: 'success',
            text: 'Order placed. You can track it in the My orders section of your profile.',
          });
        },
        onError: (error) => {
          setOrderMessage({ kind: 'error', text: error.message });
        },
      },
    );
  };

  return (
    <>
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
        onDeleted={() => navigate(paths.profile, { replace: true })}
        onOrderClick={handleOrder}
        orderPending={createOrder.isPending}
        orderPlaced={createOrder.isSuccess}
        likesCount={post.likes_count}
        commentsCount={post.comments_count}
        isLiked={post.is_liked}
      />

      {orderMessage !== null ? (
        <p
          role={orderMessage.kind === 'error' ? 'alert' : 'status'}
          className={
            orderMessage.kind === 'error'
              ? 'w-full max-w-[470px] text-center text-m text-content-negative'
              : 'w-full max-w-[470px] text-center text-m text-content-positive'
          }
        >
          {orderMessage.text}
        </p>
      ) : null}
      <CommentsSection postId={post.id} />
    </>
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
          className="inline-flex items-center gap-2 text-m font-semibold text-[#1a1a1a] transition-opacity hover:opacity-70"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to profile</span>
        </Link>

        <span className="text-m font-bold text-[#1a1a1a]">Post</span>
      </div>

      {isPending ? (
        <div className="w-full max-w-[470px] rounded-l border border-[#dbdbdb] bg-white p-8 text-center text-m text-[#8e8e8e]">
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
          <PostDetailContent key={post.id} post={post} />
        </div>
      ) : null}

      {!isPending && !isError && !post ? (
        <div className="w-full max-w-[470px] rounded-l border border-[#dbdbdb] bg-white p-8 text-center text-m text-[#8e8e8e]">
          Post not found.
        </div>
      ) : null}
    </div>
  );
};
