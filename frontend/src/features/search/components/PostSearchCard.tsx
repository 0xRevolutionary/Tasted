import { paths } from '@/app/router/paths';
import { Avatar, Card, Icon } from '@/components/ui';
import { formatSearchDate } from '@/features/search/utils/format';
import type { SearchPost } from '@/types';
import { ImageOff, Star } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export type PostSearchCardProps = {
  readonly post: SearchPost;
};

/**
 * Compact post result. The social `PostCard` is intentionally not reused here:
 * search results do not carry like/comment counts and should not expose the
 * feed's follow/order interactions.
 */
export const PostSearchCard = ({ post }: PostSearchCardProps) => {
  const [imageFailed, setImageFailed] = useState(false);
  const hasPhoto = post.photo_url.trim().length > 0 && !imageFailed;
  const hasRating = post.rating !== null && post.rating > 0;
  const publishedAt = formatSearchDate(post.published_at);

  return (
    <Link
      to={paths.post(post.id)}
      className="block rounded-m focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
    >
      <Card className="overflow-hidden transition-colors hover:bg-bg-hover">
        <div className="flex gap-3 p-3 tablet:gap-4 tablet:p-4">
          <div className="size-24 shrink-0 overflow-hidden rounded-s bg-bg-hover tablet:size-28">
            {hasPhoto ? (
              <img
                src={post.photo_url}
                alt={post.caption.length > 0 ? post.caption : `Post by ${post.author_name}`}
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
                onError={() => {
                  setImageFailed(true);
                }}
              />
            ) : (
              <span className="flex size-full items-center justify-center text-content-tertiary">
                <Icon icon={ImageOff} label="No photo" />
              </span>
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <Avatar
                src={post.author_avatar_url.length > 0 ? post.author_avatar_url : undefined}
                name={post.author_name.length > 0 ? post.author_name : 'Tasted user'}
                size="xs"
              />
              <span className="min-w-0 flex-1 truncate text-m font-semibold text-content-primary">
                {post.author_name.length > 0 ? post.author_name : 'Tasted user'}
              </span>
              {publishedAt.length > 0 ? (
                <span className="shrink-0 text-s text-content-tertiary">{publishedAt}</span>
              ) : null}
            </div>

            {post.caption.length > 0 ? (
              <p className="line-clamp-2 text-l text-content-primary">{post.caption}</p>
            ) : null}

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-m text-content-tertiary">
              {post.restaurant_name.length > 0 ? (
                <span className="truncate">{post.restaurant_name}</span>
              ) : null}
              {post.menu_item_name.length > 0 ? (
                <span className="truncate">· {post.menu_item_name}</span>
              ) : null}
              {hasRating ? (
                <span className="inline-flex items-center gap-1 text-content-notice-bold">
                  <Icon icon={Star} size="sm" fill="currentColor" />
                  {post.rating}/5
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
};
