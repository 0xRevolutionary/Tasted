/**
 * Restaurant endpoints, owned by the Restaurant service.
 *
 * PLACEHOLDER: see docs/engineering/architecture/communication.md:380-413.
 */

import type {
  ApiEnvelope,
  Menu,
  MenuId,
  MenuItem,
  PageQuery,
  Restaurant,
  RestaurantId,
} from '@/types';
import { apiClient, requestData } from './client';

export const restaurantsApi = {
  list(query?: PageQuery) {
    return requestData(
      apiClient.get<ApiEnvelope<readonly Restaurant[]>>('/api/restaurants', { params: query }),
    );
  },

  getRestaurant(restaurantId: RestaurantId) {
    return requestData(apiClient.get<ApiEnvelope<Restaurant>>(`/api/restaurants/${restaurantId}`));
  },

  getMenu(menuId: MenuId) {
    return requestData(apiClient.get<ApiEnvelope<Menu>>(`/api/menus/${menuId}`));
  },

  getMenuItem(menuItemId: string) {
    return requestData(apiClient.get<ApiEnvelope<MenuItem>>(`/api/menu-items/${menuItemId}`));
  },
};
