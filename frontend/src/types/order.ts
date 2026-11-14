/**
 * Order contract.
 *
 * Mirrors `OrderRequest` in restaurant/resto_app/models.py plus the display
 * fields added by `serialize_order_detail`.
 */

import type { MenuItemId } from './menu';
import type { RestaurantId } from './restaurant';
import type { UserId } from './user';

export type OrderId = string;

export type Order = {
  readonly id: OrderId;
  readonly user_id?: UserId;
  readonly menu_item_id?: MenuItemId | null;
  readonly resto_id?: RestaurantId | null;
  readonly status?: string | null;
  readonly created_at?: string;
  readonly updated_at?: string;
  readonly menu_item_name?: string | null;
  readonly resto_name?: string | null;
};
