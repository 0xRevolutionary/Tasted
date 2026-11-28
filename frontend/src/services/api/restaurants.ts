import type { MenuItemId, RestaurantId, UserId } from '@/types';
import { apiClient } from './client';

export interface BackendRestaurant {
  readonly id: RestaurantId;
  readonly business_user_id?: UserId;
  readonly name: string;
  readonly slug?: string | null;
  readonly description?: string | null;
  readonly address?: string | null;
  readonly city?: string | null;
  readonly country?: string | null;
}

export interface BackendMenuItem {
  readonly id: MenuItemId;
  readonly restaurant_id: RestaurantId;
  readonly name: string;
  readonly description?: string | null;
  readonly price?: string | number | null;
  readonly category?: string | null;
  readonly photo_url?: string | null;
  readonly available?: boolean | null;
}

export type CreateMenuItemRequest = {
  readonly name: string;
  readonly description?: string | null;
  readonly price?: string | null;
  readonly category?: string | null;
  readonly photo_url?: string | null;
  /** Forced to true: the backend always creates menu items as available. */
  readonly available?: true;
};

export type CreateMenuItemResponse = {
  readonly 'created-menuItem-id': MenuItemId;
};

export type DeleteMenuItemResponse = {
  readonly 'deleted successfuly!': MenuItemId;
};

const requestBare = async <T>(request: Promise<import('axios').AxiosResponse<T>>): Promise<T> => {
  const response = await request;
  return response.data;
};

export const restaurantsApi = {
  /** GET /api/restaurant/s/ -> all available restaurants */
  getAllRestaurants(): Promise<BackendRestaurant[]> {
    return requestBare(apiClient.get<BackendRestaurant[]>('/api/restaurant/s/'));
  },

  /** GET /api/restaurant/user/ -> current restaurant owner's restaurant(s) */
  getMyRestaurants(): Promise<BackendRestaurant[]> {
    return requestBare(apiClient.get<BackendRestaurant[]>('/api/restaurant/user/'));
  },

  /** GET /api/restaurant/menu/items/?resto_id=<id> -> every menu item of a restaurant */
  async getRestaurantMenuItems(restoId: RestaurantId): Promise<BackendMenuItem[]> {
    try {
      const items = await requestBare(
        apiClient.get<BackendMenuItem[]>('/api/restaurant/menu/items/', {
          params: { resto_id: restoId },
        }),
      );
      return Array.isArray(items) ? items : [];
    } catch {
      // Backend returns 400 when a restaurant has no menu items yet
      return [];
    }
  },

  /** POST /api/restaurant/add-order/ -> create an order for a menu item */
  createOrder(restoId: RestaurantId, itemId: MenuItemId) {
    return requestBare(
      apiClient.post<{ 'order-created-id': string }>('/api/restaurant/add-order/', {
        resto_id: restoId,
        item_id: itemId,
      }),
    );
  },

  /** POST /api/restaurant/add-menu -> add an item to the current business user's menu */
  createMenuItem(payload: CreateMenuItemRequest): Promise<CreateMenuItemResponse> {
    return requestBare(apiClient.post<CreateMenuItemResponse>('/api/restaurant/add-menu', payload));
  },

  /** DELETE /api/restaurant/delete/Item/?item_id=<id> -> delete one of the owner's menu items */
  deleteMenuItem(itemId: MenuItemId): Promise<DeleteMenuItemResponse> {
    return requestBare(
      apiClient.delete<DeleteMenuItemResponse>('/api/restaurant/delete/Item/', {
        params: { item_id: itemId },
      }),
    );
  },
};
