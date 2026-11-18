import type { MenuItemId, Post, RestaurantId } from '@/types';
import { useUserProfile } from '@/features/users';
import { PostCard } from '@/features/posts';
import { useState } from 'react';
import { useCreateOrder } from '@/features/orders';
import { CommentsSection } from './CommentsSection';

export const FeedPostItem = ({ post }: { post: Post }) => {
    const { data: author } = useUserProfile(post.user_id);
    const createOrder = useCreateOrder();
    const [commentsOpen, setCommentsOpen] = useState(false);
    const [orderMessage, setOrderMessage] = useState<{
        kind: 'success' | 'error';
        text: string;
    } | null>(null);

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
                    setOrderMessage({
                        kind: 'error',
                        text: error.message ?? 'An error occurred while placing the order. Please try again.',
                    });
                },
            },
        );
    };

  return (
    <div className="flex w-full max-w-[470px] flex-col items-center gap-2">
        <PostCard
            id={post.id}
            authorId={post.user_id}
            authorName={author?.username ?? 'Unknown'}
            authorAvatarUrl={author?.avatarUrl}
            photoUrl={post.photo_url}
            caption={post.caption}
            rating={post.rating ?? undefined}
            restaurantId={post.restaurant_id}
            menuItemId={post.menu_item_id ?? undefined}
            isFollowing={author?.isFollowing ?? false}
            onOrderClick={handleOrder}
            orderPending={createOrder.isPending}
            orderPlaced={createOrder.isSuccess}
            likesCount={post.likes_count}
            commentsCount={post.comments_count}
            isLiked={post.is_liked}
            onCommentClick={() => setCommentsOpen((open) => !open)}
        />
        {commentsOpen ? <CommentsSection postId={post.id} /> : null}
        {orderMessage !== null ? (
            <p
              role={orderMessage.kind === 'error' ? 'alert' : 'status'}
              className={orderMessage.kind === 'error' ? 'text-center text-sm text-content-negative' : 'text-center text-sm text-content-positive'}
            >
              {orderMessage.text}
            </p>
        ) : null}
    </div>
  );
};
