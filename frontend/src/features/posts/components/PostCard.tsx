import { useAuth } from '@/app/providers/AuthProvider';
import type { PostId, UserId, UserRole } from '@/types';
import { useState } from 'react';

export interface PostCardProps {
  readonly id: PostId;
  readonly authorId?: UserId;
  readonly authorName: string;
  readonly authorAvatarUrl?: string;
  readonly location?: string;
  /**
   * Role of the post author.
   * - `'restaurant'` (or `isRestaurant={true}`): Shows "Order It" first, then shows the dynamic 5-star rating after ordering.
   * - `'food_lover'` / `'user'`: Neither "Order It" nor Rating is rendered.
   */
  readonly authorRole?: UserRole | 'user' | 'restaurant';
  readonly isRestaurant?: boolean;
  readonly photoUrl: string;
  readonly caption?: string;
  /** Initial rating (0 to 5). */
  readonly rating?: number;
  /** Whether the current user has already ordered from this post. */
  readonly hasOrdered?: boolean;
  readonly likesCount?: number;
  readonly commentsCount?: number;
  readonly isLiked?: boolean;
  readonly isFollowing?: boolean;
  readonly onLikeToggle?: (postId: PostId, nextLiked: boolean) => void;
  readonly onCommentClick?: (postId: PostId) => void;
  readonly onFollowToggle?: (authorId: UserId | undefined, nextFollowing: boolean) => void;
  readonly onOrderClick?: (postId: PostId) => void;
  readonly onRatingChange?: (postId: PostId, newRating: number) => void;
  readonly className?: string;
}

/** Inline Heart icon (outline when unliked, red filled when liked). */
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

/** Inline Comment icon matching the reference design (speech square with lines). */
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

/** Inline Pizza Slice icon for the "Order It" button. */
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

/** Interactive Star icon supporting full, half, or empty fill. */
const InteractiveStar = ({
  starValue,
  displayRating,
  onSelect,
  onHover,
}: {
  starValue: number;
  displayRating: number;
  onSelect: (value: number) => void;
  onHover: (value: number | null) => void;
}) => {
  const fillAmount = Math.max(0, Math.min(1, displayRating - (starValue - 1)));
  const clipId = `star-clip-${starValue}-${Math.round(fillAmount * 100)}`;

  return (
    <button
      type="button"
      onClick={() => onSelect(starValue)}
      onMouseEnter={() => onHover(starValue)}
      onFocus={() => onHover(starValue)}
      onBlur={() => onHover(null)}
      aria-label={`Rate ${starValue} out of 5 stars`}
      className="cursor-pointer p-0.5 transition-transform hover:scale-115 active:scale-95"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="0" width={24 * fillAmount} height="24" />
          </clipPath>
        </defs>
        {/* Unfilled white star */}
        <path
          d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
          fill="#ffffff"
        />
        {/* Filled yellow star */}
        {fillAmount > 0 ? (
          <path
            d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            fill="#facc15"
            clipPath={`url(#${clipId})`}
          />
        ) : null}
      </svg>
    </button>
  );
};

export const PostCard = ({
  id,
  authorId,
  authorName,
  authorAvatarUrl,
  location,
  authorRole = 'food_lover',
  isRestaurant,
  photoUrl,
  caption,
  rating: initialRating = 0,
  hasOrdered: initialHasOrdered = false,
  likesCount = 0,
  commentsCount = 0,
  isLiked: initialLiked = false,
  isFollowing: initialFollowing = false,
  onLikeToggle,
  onCommentClick,
  onFollowToggle,
  onOrderClick,
  onRatingChange,
  className = '',
}: PostCardProps) => {
  const { user } = useAuth();

  const [liked, setLiked] = useState(initialLiked);
  const [likeDelta, setLikeDelta] = useState(0);
  const [following, setFollowing] = useState(initialFollowing);
  const [avatarFailed, setAvatarFailed] = useState(false);

  // Order & dynamic rating state (for restaurant posts)
  const [ordered, setOrdered] = useState(initialHasOrdered);
  const [currentRating, setCurrentRating] = useState(initialRating);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);

  const isRestaurantPost = isRestaurant ?? authorRole === 'restaurant';

  // Hide Follow button when the post belongs to the logged-in user
  const isOwnPost = Boolean(
    user &&
      ((authorId && user.id === authorId) ||
        user.username.toLowerCase() === authorName.toLowerCase())
  );

  const handleLike = () => {
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikeDelta((prev) => (nextLiked ? prev + 1 : prev - 1));
    onLikeToggle?.(id, nextLiked);
  };

  const handleFollow = () => {
    const nextFollowing = !following;
    setFollowing(nextFollowing);
    onFollowToggle?.(authorId, nextFollowing);
  };

  const handleOrder = () => {
    setOrdered(true);
    onOrderClick?.(id);
  };

  const handleSelectRating = (newRating: number) => {
    setCurrentRating(newRating);
    onRatingChange?.(id, newRating);
  };

  const totalLikes = Math.max(0, likesCount + likeDelta);
  const displayedRating = hoveredRating ?? currentRating;

  return (
    <article
      className={`w-full max-w-[470px] overflow-hidden rounded-2xl border border-[#dbdbdb] bg-white text-[#1a1a1a] shadow-l1 ${className}`}
    >
      {/* 1. Header: Avatar, Author Name, Location, and Follow button (hidden on own posts) */}
      <header className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          {authorAvatarUrl && !avatarFailed ? (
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
          )}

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
            onClick={handleFollow}
            className={`shrink-0 cursor-pointer rounded-xl px-5 py-1.5 text-sm font-medium transition-colors ${
              following
                ? 'bg-[#8bbbc9] text-white'
                : 'bg-[#f0f2f5] text-[#1a1a1a] hover:bg-[#e4e6eb]'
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
        {/* Left/Center: Like & Comment centered and spaced apart */}
        <div
          className={`flex items-center ${
            isRestaurantPost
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

        {/* Right (Restaurant only): "Order It" button before ordering -> Dynamic 5-star rating after ordering */}
        {isRestaurantPost ? (
          <div className="flex items-center">
            {!ordered ? (
              <button
                type="button"
                onClick={handleOrder}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#8bbbc9] px-3.5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 active:scale-[0.98]"
              >
                <PizzaIcon />
                <span>Order It</span>
              </button>
            ) : (
              <div
                role="group"
                aria-label={`Rate this dish (${currentRating} out of 5 stars)`}
                onMouseLeave={() => setHoveredRating(null)}
                className="inline-flex items-center gap-0.5 rounded-lg bg-[#8bbbc9] px-2.5 py-1.5"
              >
                {[1, 2, 3, 4, 5].map((starValue) => (
                  <InteractiveStar
                    key={starValue}
                    starValue={starValue}
                    displayRating={displayedRating}
                    onSelect={handleSelectRating}
                    onHover={setHoveredRating}
                  />
                ))}
              </div>
            )}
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
