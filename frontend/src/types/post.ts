/**
 * Social posts contract.
 *
 * Mirrors the Post model in social/posts/models.py while remaining compatible
 * with frontend author_id and imageUrl conventions.
 */

import type { MenuItemId } from '@/types/menu';
import type { RestaurantId } from '@/types/restaurant';
import type { UserId } from '@/types/user';

export type PostId = string;

export type Post = {
  readonly id: PostId;
  readonly user_id?: UserId;
  readonly author_id?: UserId;
  readonly restaurant_id: RestaurantId;
  readonly menu_item_id?: MenuItemId | null;
  readonly rating?: number | null;
  readonly caption: string;
  readonly photo_url: string;
  readonly imageUrl?: string;
  readonly created_at?: string;
  readonly updated_at?: string;
  readonly likes_count?: number;
  readonly comments_count?: number;
  readonly is_liked?: boolean;
};
