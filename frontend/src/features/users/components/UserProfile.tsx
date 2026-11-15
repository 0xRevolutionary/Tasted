import { paths } from '@/app/router/paths';
import { Skeleton } from '@/components/ui';
import { cn, type ClassValue } from '@/lib/cn';
import type { PostId, UserId } from '@/types';
import { Camera, ClipboardList, Grid3X3, ImageOff, Star, UtensilsCrossed } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

/**
 * User data accepted by the reusable UserProfile component.
 * Supports both camelCase frontend User models and snake_case API payloads.
 */
export interface ProfileUser {
  readonly id?: UserId;
  readonly username: string;
  readonly email: string;
  readonly bio?: string;
  readonly avatarUrl?: string;
  readonly avatar_url?: string;
  readonly followerCount?: number;
  readonly follower_count?: number;
  readonly friendCount?: number;
  readonly friend_count?: number;
  readonly isFollowing?: boolean;
  readonly is_following?: boolean;
}

/**
 * Post item accepted by the reusable UserProfile component.
 * Supports both snake_case (`photo_url`) from the Social service and camelCase (`imageUrl`).
 */
export interface ProfilePost {
  readonly id: PostId;
  readonly photo_url?: string;
  readonly imageUrl?: string;
  readonly caption?: string;
  readonly rating?: number | null;
  readonly created_at?: string;
  readonly user_id?: UserId;
  readonly author_id?: UserId;
}

const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const AVATAR_ACCEPT = ALLOWED_AVATAR_TYPES.join(',');

const validateAvatarFile = (file: File): string | null => {
  if (!ALLOWED_AVATAR_TYPES.includes(file.type as (typeof ALLOWED_AVATAR_TYPES)[number])) {
    return 'Please choose a JPEG, PNG, or WebP image.';
  }

  if (file.size > MAX_AVATAR_SIZE_BYTES) {
    return 'Avatar size must be 2 MB or smaller.';
  }

  return null;
};

export interface UserProfileProps {
  readonly user: ProfileUser;
  readonly posts: readonly ProfilePost[];
  readonly isLoading?: boolean;
  readonly editableAvatar?: boolean;
  readonly friendsHref?: string;
  readonly onAvatarChange?: (file: File, previewUrl: string) => void;
  readonly onPostClick?: (post: ProfilePost) => void;
  /** Optional second profile tab rendered next to "Posts". */
  readonly ordersLabel?: string;
  readonly ordersContent?: ReactNode;
  /** When provided, the profile shows Posts and Menu tabs and renders this on the Menu tab. */
  readonly menu?: ReactNode;
  readonly className?: ClassValue;
}

type PostGridTileProps = {
  readonly post: ProfilePost;
  readonly onPostClick?: (post: ProfilePost) => void;
};

const PostGridTile = ({ post, onPostClick }: PostGridTileProps) => {
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = post.photo_url || post.imageUrl || '';
  const hasValidImage = imageSrc.length > 0 && !imageFailed;

  const tileContent = (
    <>
      {hasValidImage ? (
        <img
          src={imageSrc}
          alt={post.caption ?? `Post ${post.id}`}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={() => {
            setImageFailed(true);
          }}
        />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-1 bg-bg-hover p-2 text-center text-content-tertiary">
          <ImageOff size={20} aria-hidden="true" />
          {post.caption ? (
            <span className="line-clamp-2 text-xs text-content-secondary">{post.caption}</span>
          ) : null}
        </div>
      )}

      {/* Instagram-style hover overlay */}
      <div
        className={cn(
          'absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/45 p-2 text-white',
          'opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100',
        )}
      >
        {post.rating !== undefined ? (
          <div className="flex items-center gap-1 text-m font-semibold">
            <Star size={16} className="fill-current" aria-hidden="true" />
            <span>{post.rating}/5</span>
          </div>
        ) : null}
        {post.caption ? (
          <p className="line-clamp-2 text-center text-xs text-white/95">{post.caption}</p>
        ) : null}
      </div>
    </>
  );

  const sharedClasses = cn(
    'group relative aspect-square w-full overflow-hidden rounded-xs bg-bg-hover',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
  );

  if (onPostClick !== undefined) {
    return (
      <button
        type="button"
        onClick={() => {
          onPostClick(post);
        }}
        className={cn(sharedClasses, 'cursor-pointer border-0 p-0 text-left')}
        aria-label={post.caption ? `View post: ${post.caption}` : `View post ${post.id}`}
      >
        {tileContent}
      </button>
    );
  }

  return (
    <Link
      to={paths.post(post.id)}
      className={sharedClasses}
      aria-label={post.caption ? `View post: ${post.caption}` : `View post ${post.id}`}
    >
      {tileContent}
    </Link>
  );
};

/**
 * Reusable Instagram-style UserProfile component.
 *
 * Layout:
 * 1. Header section: User avatar (with Edit Avatar upload picker), username, email, and follower/friend counts.
 * 2. Content section: Responsive 3-column grid rendering the user's posts, with
 *    optional Menu and Orders tabs supplied by the parent.
 */
export const UserProfile = ({
  user,
  posts,
  isLoading = false,
  editableAvatar = true,
  friendsHref,
  onAvatarChange,
  onPostClick,
  ordersLabel = 'Orders',
  ordersContent,
  menu,
  className,
}: UserProfileProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [previewAvatarUrl, setPreviewAvatarUrl] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'posts' | 'menu' | 'orders'>('posts');

  useEffect(() => {
    setActiveTab('posts');
  }, [user.id]);

  const propAvatarUrl = user.avatarUrl || user.avatar_url || '';
  const hasMenuTab = menu !== undefined;
  const hasOrdersTab = ordersContent !== undefined;
  const hasTabs = hasMenuTab || hasOrdersTab;

  useEffect(() => {
    if ((activeTab === 'menu' && !hasMenuTab) || (activeTab === 'orders' && !hasOrdersTab)) {
      setActiveTab('posts');
    }
  }, [activeTab, hasMenuTab, hasOrdersTab]);

  useEffect(() => {
    setAvatarFailed(false);
    setAvatarError(null);
    setPreviewAvatarUrl(null);
  }, [propAvatarUrl]);

  const handleOpenFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const validationError = validateAvatarFile(file);
    if (validationError !== null) {
      setAvatarError(validationError);
      event.target.value = '';
      return;
    }

    setAvatarError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (result !== null) {
        setAvatarFailed(false);
        setPreviewAvatarUrl(result);
        onAvatarChange?.(file, result);
      }
    };
    reader.readAsDataURL(file);

    // Reset input value so selecting the same file again still triggers onChange
    event.target.value = '';
  };

  if (isLoading) {
    return (
      <div
        className={cn('mx-auto flex w-full max-w-[56rem] flex-col gap-6', className)}
        aria-busy="true"
        aria-label="Loading user profile"
      >
        <header className="flex w-full items-center gap-4 px-2 py-2 sm:gap-8 tablet:px-6">
          <Skeleton className="size-20 shrink-0 sm:size-24 tablet:size-28" rounded="circle" />
          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            <Skeleton className="h-6 w-40" rounded="s" />
            <Skeleton className="h-4 w-52" rounded="s" />
            <Skeleton className="h-4 w-28" rounded="s" />
          </div>
        </header>

        <div className="w-full border-t border-[#dbdbdb] pt-4">
          <div className="grid w-full grid-cols-3 gap-1 sm:gap-2 tablet:gap-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="aspect-square w-full" rounded="xs" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const displayUsername =
    typeof user.username === 'string' && user.username.trim().length > 0 ? user.username : '';

  const activeAvatarUrl = previewAvatarUrl ?? propAvatarUrl;
  const hasUploadedAvatar = activeAvatarUrl.length > 0 && !avatarFailed;
  const resolvedAvatarUrl = hasUploadedAvatar ? activeAvatarUrl : '/no-profile.svg';

  const displayEmail =
    typeof user.email === 'string' && user.email.trim().length > 0 ? user.email : '';

  const displayBio = typeof user.bio === 'string' ? user.bio.trim() : '';

  const resolvedFollowerCount = user.followerCount ?? user.follower_count ?? 0;
  const resolvedFriendCount = user.friendCount ?? user.friend_count ?? 0;
  const friendCountLabel = `${resolvedFriendCount.toLocaleString()} ${
    resolvedFriendCount === 1 ? 'friend' : 'friends'
  }`;

  return (
    <div className={cn('mx-auto flex w-full max-w-[56rem] flex-col', className)}>
      {/* Hidden file input for avatar upload */}
      {editableAvatar ? (
        <input
          ref={fileInputRef}
          type="file"
          accept={AVATAR_ACCEPT}
          onChange={handleFileChange}
          className="hidden"
          aria-label="Upload profile picture"
        />
      ) : null}

      {/* 1. Header section: User avatar, username, email, and follower/friend counts */}
      <header
        aria-label="Profile header"
        className="flex w-full items-center gap-4 px-2 pb-6 pt-2 sm:gap-8 tablet:gap-10 tablet:px-6 tablet:pb-8"
      >
        {/* Avatar with camera overlay trigger */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={editableAvatar ? handleOpenFilePicker : undefined}
            disabled={!editableAvatar}
            aria-label="Change profile photo"
            className={cn(
              'group relative block rounded-full border border-[#dbdbdb] bg-white p-0.5',
              editableAvatar &&
                'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
            )}
          >
            <img
              src={resolvedAvatarUrl}
              alt={`${displayUsername}'s avatar`}
              className="size-20 rounded-full object-cover sm:size-24 tablet:size-28"
              onError={() => {
                setAvatarFailed(true);
              }}
            />

            {editableAvatar ? (
              <>
                <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/35 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                  <Camera size={22} aria-hidden="true" />
                </span>
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 flex size-7 items-center justify-center rounded-full border-2 border-white bg-[#8bbbc9] text-white shadow-l1 transition-transform duration-150 group-hover:scale-105"
                >
                  <Camera size={14} />
                </span>
              </>
            ) : null}
          </button>
        </div>

        {/* User info: username, email, follower/friend counts, and Edit Avatar button */}
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="break-words text-heading-s font-semibold text-[#262626] tablet:text-heading-m">
              {displayUsername}
            </h1>

            {editableAvatar ? (
              <button
                type="button"
                onClick={handleOpenFilePicker}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-s border border-[#dbdbdb] bg-white px-2.5 py-1 text-s font-semibold text-[#262626] transition-colors hover:bg-[#f2f2f2] active:bg-[#e5e5e5]"
              >
                <Camera size={13} aria-hidden="true" />
                <span>Edit Avatar</span>
              </button>
            ) : null}
          </div>

          <p className="break-all text-m text-[#666666]">{displayEmail}</p>

          {displayBio.length > 0 ? (
            <p className="whitespace-pre-line break-words text-m text-[#262626]">{displayBio}</p>
          ) : null}

          <div className="mt-1 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-m text-[#262626]">
            <span className="flex items-baseline gap-1.5">
              <span className="font-semibold">{resolvedFollowerCount.toLocaleString()}</span>
              <span className="text-[#666666]">
                {resolvedFollowerCount === 1 ? 'follower' : 'followers'}
              </span>
            </span>
            {friendsHref !== undefined ? (
              <Link
                to={friendsHref}
                aria-label={`View ${friendCountLabel}`}
                className="flex items-baseline gap-1.5 rounded-xs hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
              >
                <span className="font-semibold">{resolvedFriendCount.toLocaleString()}</span>
                <span className="text-[#666666]">
                  {resolvedFriendCount === 1 ? 'friend' : 'friends'}
                </span>
              </Link>
            ) : (
              <span className="flex items-baseline gap-1.5">
                <span className="font-semibold">{resolvedFriendCount.toLocaleString()}</span>
                <span className="text-[#666666]">
                  {resolvedFriendCount === 1 ? 'friend' : 'friends'}
                </span>
              </span>
            )}
          </div>

          {avatarError !== null ? (
            <p className="text-m text-content-negative" role="alert">
              {avatarError}
            </p>
          ) : null}
        </div>
      </header>

      {/* 2. Content section: Posts, plus Menu and Orders tabs when supplied */}
      <section
        aria-label={
          activeTab === 'menu' && hasMenuTab
            ? 'Menu'
            : activeTab === 'orders' && hasOrdersTab
              ? ordersLabel
              : 'User posts'
        }
        className="w-full border-t border-[#dbdbdb]"
      >
        {hasTabs ? (
          <div
            role="tablist"
            aria-label="Profile sections"
            className="flex w-full justify-center gap-8"
          >
            <button
              type="button"
              role="tab"
              id="profile-posts-tab"
              aria-controls="profile-posts-panel"
              aria-selected={activeTab === 'posts'}
              onClick={() => setActiveTab('posts')}
              className={cn(
                '-mt-px flex cursor-pointer items-center gap-1.5 border-t py-3 text-xs font-semibold tracking-widest uppercase transition-colors',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
                activeTab === 'posts'
                  ? 'border-[#262626] text-[#262626]'
                  : 'border-transparent text-[#8e8e8e] hover:text-[#262626]',
              )}
            >
              <Grid3X3 size={14} aria-hidden="true" />
              <span>Posts</span>
            </button>

            {hasMenuTab ? (
              <button
                type="button"
                role="tab"
                id="profile-menu-tab"
                aria-controls="profile-menu-panel"
                aria-selected={activeTab === 'menu'}
                onClick={() => setActiveTab('menu')}
                className={cn(
                  '-mt-px flex cursor-pointer items-center gap-1.5 border-t py-3 text-xs font-semibold tracking-widest uppercase transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
                  activeTab === 'menu'
                    ? 'border-[#262626] text-[#262626]'
                    : 'border-transparent text-[#8e8e8e] hover:text-[#262626]',
                )}
              >
                <UtensilsCrossed size={14} aria-hidden="true" />
                <span>Menu</span>
              </button>
            ) : null}

            {hasOrdersTab ? (
              <button
                type="button"
                role="tab"
                id="profile-orders-tab"
                aria-controls="profile-orders-panel"
                aria-selected={activeTab === 'orders'}
                onClick={() => setActiveTab('orders')}
                className={cn(
                  '-mt-px flex cursor-pointer items-center gap-1.5 border-t py-3 text-xs font-semibold tracking-widest uppercase transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
                  activeTab === 'orders'
                    ? 'border-[#262626] text-[#262626]'
                    : 'border-transparent text-[#8e8e8e] hover:text-[#262626]',
                )}
              >
                <ClipboardList size={14} aria-hidden="true" />
                <span>{ordersLabel}</span>
              </button>
            ) : null}
          </div>
        ) : (
          <div className="flex w-full justify-center">
            <div className="-mt-px flex items-center gap-1.5 border-t border-[#262626] py-3 text-xs font-semibold tracking-widest text-[#262626] uppercase">
              <Grid3X3 size={14} aria-hidden="true" />
              <span>Posts</span>
            </div>
          </div>
        )}

        {activeTab === 'menu' && hasMenuTab ? (
          <div role="tabpanel" id="profile-menu-panel" aria-labelledby="profile-menu-tab">
            {menu}
          </div>
        ) : activeTab === 'orders' && hasOrdersTab ? (
          <div
            role="tabpanel"
            id="profile-orders-panel"
            aria-labelledby="profile-orders-tab"
            className="px-2 pb-8 tablet:px-6"
          >
            {ordersContent}
          </div>
        ) : (
          <div
            role={hasTabs ? 'tabpanel' : undefined}
            id={hasTabs ? 'profile-posts-panel' : undefined}
            aria-labelledby={hasTabs ? 'profile-posts-tab' : undefined}
          >
            {posts.length === 0 ? (
              <div className="flex w-full flex-col items-center justify-center gap-3 px-4 py-12 text-center">
                <span className="flex size-12 items-center justify-center rounded-circle bg-bg-hover text-content-tertiary">
                  <Grid3X3 size={22} aria-hidden="true" />
                </span>

                <div className="flex w-full max-w-[22rem] flex-col gap-1">
                  <h3 className="text-heading-s font-semibold text-content-primary">
                    No posts yet
                  </h3>
                  <p className="text-m text-content-tertiary">
                    When {displayUsername} shares food moments, they will appear here in a 3-column
                    grid.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid w-full grid-cols-3 gap-1 sm:gap-2 tablet:gap-3">
                {posts.map((post) => (
                  <PostGridTile key={post.id} post={post} onPostClick={onPostClick} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
