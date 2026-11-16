import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import type { MenuItemId, PostId, RestaurantId, UserAccountType, UserId } from '@/types';
import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFollowUser } from '@/features/users';
import {useToggleLike} from '@/features/posts/hooks/useToggleLike';


export interface PostCardProps {
  readonly id: PostId;
  readonly authorId?: UserId;
  readonly authorName: string;
  readonly authorAvatarUrl?: string;
  readonly location?: string;
  readonly authorRole?: UserAccountType;
  readonly restaurantId?: RestaurantId;
  readonly menuItemId?: MenuItemId;
  readonly photoUrl: string;
  readonly caption?: string;
  /** Author's rating from creation; display-only. */
  readonly rating?: number;
  readonly likesCount?: number;
  readonly commentsCount?: number;
  readonly isLiked?: boolean;
  readonly isFollowing?: boolean;
  readonly onCommentClick?: (postId: PostId) => void;
  readonly onFollowToggle?: (authorId: UserId | undefined, nextFollowing: boolean) => void;
  readonly onOrderClick?: (
    postId: PostId,
    restaurantId: RestaurantId,
    menuItemId: MenuItemId,
  ) => void;
  /** Disables the order action while the request is in flight. */
  readonly orderPending?: boolean;
  /** Keeps the order action disabled after a successful request. */
  readonly orderPlaced?: boolean;
  readonly className?: string;
}

const HeartIcon = ({ liked }: { liked: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    className={`h-6 w-6 shrink-0 transition-transform duration-150 ${
      liked ? 'scale-110 text-[#ed4956]' : 'text-[#1a1a1a]'
    }`}
    fill={liked ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const CommentIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-6 w-6 shrink-0 text-[#1a1a1a]"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    <line x1="8" y1="8" x2="16" y2="8" />
    <line x1="8" y1="12" x2="14" y2="12" />
  </svg>
);

const PizzaIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4 shrink-0 text-white"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M15 11h.01" />
    <path d="M11 15h.01" />
    <path d="M16 16h.01" />
    <path d="m2 16 20 6-6-20A20 20 0 0 0 2 16" />
    <path d="M5.71 17.11a17.04 17.04 0 0 1 11.4-11.4" />
  </svg>
);

export const PostCard = ({
  id,
  authorId,
  authorName,
  authorAvatarUrl,
  location,
  authorRole,
  restaurantId,
  menuItemId,
  photoUrl,
  caption,
  rating = 0,
  likesCount = 0,
  commentsCount = 0,
  isLiked: initialLiked = false,
  isFollowing: initialFollowing = false,
  onCommentClick,
  onFollowToggle,
  onOrderClick,
  orderPending = false,
  orderPlaced = false,
  className = '',
}: PostCardProps) => {
  const { user } = useAuth();
  const followAuthor = useFollowUser();
  const toggleLike = useToggleLike();

  const [liked, setLiked] = useState(initialLiked);
  const [likeDelta, setLikeDelta] = useState(0);
  const [following, setFollowing] = useState(initialFollowing);
  const [avatarFailed, setAvatarFailed] = useState(false);

  // Keep the button in sync when the author profile loads or changes.
  useEffect(() => {
    setFollowing(initialFollowing);
  }, [authorId, initialFollowing]);
  
  useEffect(() => {
    setLiked(initialLiked);
    setLikeDelta(0);
  }, [initialLiked, likesCount]);

  const isOwnPost = Boolean(
    user &&
    ((authorId && user.id === authorId) ||
      user.username.toLowerCase() === authorName.toLowerCase()),
  );

  // Only allow ordering when both restaurantId and menuItemId exist.
  const canOrder = Boolean(restaurantId && menuItemId);
  // A business author should never see the order action on their own post.
  const isFoodBusinessAuthor =
    isOwnPost && (authorRole === 'food_business' || user?.role === 'food_business');
  const showOrderButton = canOrder && !isFoodBusinessAuthor;
  const showRatingBadge = rating > 0;

  const handleLike = () => {
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikeDelta((prev) => (nextLiked ? prev + 1 : prev - 1));
    toggleLike.mutate(
      { postId: id, isLiked: nextLiked },
      {
        onError: () => {
          setLiked(!nextLiked);
          setLikeDelta((prev) => (nextLiked ? prev - 1 : prev + 1));
        },
      },
    );
  };

  const handleFollowToggle = () => {
    if (authorId === undefined || followAuthor.isPending) {
      return;
    }

    const nextFollowing = !following;
    followAuthor.mutate(
      { userId: authorId, follow: nextFollowing },
      {
        onSuccess: () => {
          setFollowing(nextFollowing);
          onFollowToggle?.(authorId, nextFollowing);
        },
      },
    );
  };

  const handleOrderClick = () => {
    if (restaurantId && menuItemId) {
      onOrderClick?.(id, restaurantId, menuItemId);
    }
  };

  const totalLikes = Math.max(0, likesCount + likeDelta);
  const profileLabel = authorName.trim().length > 0 ? authorName : 'user';

  const avatarContent =
    authorAvatarUrl && !avatarFailed ? (
      <img
        src={authorAvatarUrl}
        alt={authorName}
        className="h-10 w-10 shrink-0 rounded-full object-cover"
        onError={() => setAvatarFailed(true)}
      />
    ) : (
      <div
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e4e6eb] text-sm font-bold text-[#4d4d4d]"
      >
        {authorName.charAt(0).toUpperCase()}
      </div>
    );

  const authorAvatar =
    authorId !== undefined ? (
      <Link
        to={paths.user(authorId)}
        aria-label={`View ${profileLabel}'s profile`}
        className="shrink-0 rounded-full transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
      >
        {avatarContent}
      </Link>
    ) : (
      avatarContent
    );

  return (
    <article
      className={`w-full max-w-[470px] overflow-hidden rounded-2xl border border-[#dbdbdb] bg-white text-[#1a1a1a] shadow-l1 ${className}`}
    >
      {/* 1. Header */}
      <header className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          {authorAvatar}

          <div className="flex min-w-0 flex-col">
            <span className="truncate text-base leading-tight font-bold text-[#1a1a1a]">
              {authorName}
            </span>
            {location ? (
              <span className="truncate text-xs leading-tight text-[#4d4d4d]">{location}</span>
            ) : null}
          </div>
        </div>

        {!isOwnPost ? (
          <button
            type="button"
            onClick={handleFollowToggle}
            disabled={followAuthor.isPending}
            aria-busy={followAuthor.isPending || undefined}
            className={`shrink-0 cursor-pointer rounded-xl px-5 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              following
                ? 'bg-[#f0f2f5] text-[#1a1a1a] hover:bg-[#e4e6eb]'
                : 'bg-[#8bbbc9] text-white'
            }`}
          >
            {following ? 'Following' : 'Follow'}
          </button>
        ) : null}
      </header>

      {/* 2. Dish Photo */}
      <div className="aspect-square w-full overflow-hidden bg-[#f2f2f2]">
        <img
          src={photoUrl}
          alt={caption ?? `${authorName} post`}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>

      {/* 3. Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3">
        <div
          className={`flex items-center ${
            showOrderButton || showRatingBadge
              ? 'flex-1 justify-evenly'
              : 'w-full justify-center gap-16'
          }`}
        >
          <button
            type="button"
            onClick={handleLike}
            aria-label={liked ? 'Unlike post' : 'Like post'}
            aria-pressed={liked}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#1a1a1a] transition-transform active:scale-95"
          >
            <HeartIcon liked={liked} />
            <span>{totalLikes}</span>
          </button>

          <button
            type="button"
            onClick={() => onCommentClick?.(id)}
            aria-label="Comment on post"
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#1a1a1a] transition-transform active:scale-95"
          >
            <CommentIcon />
            <span>{commentsCount}</span>
          </button>
        </div>

        {/* Right: Rating Stars & Order It button */}
        {showOrderButton || showRatingBadge ? (
          <div className="flex items-center gap-2">
            {showRatingBadge ? (
              <div
                role="img"
                aria-label={`Author rating: ${rating} out of 5 stars`}
                className="inline-flex items-center gap-0.5 rounded-lg bg-[#8bbbc9] px-2.5 py-1.5"
              >
                {[1, 2, 3, 4, 5].map((starValue) => (
                  <Star
                    key={starValue}
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 ${
                      starValue <= rating
                        ? 'fill-[#facc15] text-[#facc15]'
                        : 'fill-white text-white'
                    }`}
                  />
                ))}
              </div>
            ) : null}

            {showOrderButton ? (
              <button
                type="button"
                onClick={handleOrderClick}
                disabled={orderPending || orderPlaced}
                aria-busy={orderPending || undefined}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#8bbbc9] px-3.5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {orderPending ? (
                  <span
                    aria-hidden="true"
                    className="size-4 animate-spin rounded-circle border-2 border-current border-t-transparent"
                  />
                ) : (
                  <PizzaIcon />
                )}
                <span>{orderPlaced ? 'Ordered' : orderPending ? 'Ordering…' : 'Order It'}</span>
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* 4. Caption */}
      {caption ? (
        <div className="px-4 pb-4">
          <p className="text-sm leading-snug text-[#1a1a1a]">{caption}</p>
        </div>
      ) : null}
    </article>
  );
};
