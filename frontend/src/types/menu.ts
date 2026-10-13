/**
 * PLACEHOLDER: the Menu contract is not defined.
 *
 * Attribute list is conceptual only (docs/product/Domains/03-menu-items.md):
 * name, description, price, availability, images, restaurant association.
 */

import type { RestaurantId } from '@/types/restaurant';

export type MenuId = string;
export type MenuItemId = string;

export type Menu = {
  readonly id: MenuId;
};

export type MenuItem = {
  readonly id: MenuItemId;
  readonly restaurant_id?: RestaurantId;
};
