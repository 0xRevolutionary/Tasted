/**
 * Menu identifiers and shared reference types.
 *
 * The full API shape lives in `src/services/api/restaurants.ts`
 * (`BackendMenuItem`), which mirrors the menu-item endpoints.
 */

import type { RestaurantId } from '@/types/restaurant';

export type MenuItemId = string;

export type MenuItem = {
  readonly id: MenuItemId;
  readonly restaurant_id?: RestaurantId;
};
