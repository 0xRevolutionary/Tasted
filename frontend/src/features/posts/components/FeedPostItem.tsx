import type { Post } from '@/types';
import { useUserProfile } from '@/features/users';
import { PostCard } from './PostCard';


export const FeedPostItem = ({ post }: { post: Post }) => {
    const { data: author } = useUserProfile(post.user_id);
    return (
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
      />
    );
};