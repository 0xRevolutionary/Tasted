import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import {
  restaurantsApi,
  type ApiError,
  type BackendMenuItem,
  type BackendRestaurant,
} from '@/services/api';
import type { RestaurantId, UserId } from '@/types';
import { restaurantKeys, useRestaurants } from './useRestaurants';

export const menuKeys = {
  all: [...restaurantKeys.all, 'menu'] as const,
  byRestaurant: (restaurantId: RestaurantId) => [...menuKeys.all, restaurantId] as const,
};

/** Fetches every menu item of a restaurant, including unavailable ones. */
export const useRestaurantMenuItems = (
  restaurantId?: RestaurantId,
): UseQueryResult<BackendMenuItem[], ApiError> =>
  useQuery<BackendMenuItem[], ApiError>({
    queryKey: restaurantId !== undefined ? menuKeys.byRestaurant(restaurantId) : menuKeys.all,
    queryFn: () =>
      restaurantId !== undefined
        ? restaurantsApi.getRestaurantMenuItems(restaurantId)
        : Promise.resolve([]),
    enabled: restaurantId !== undefined,
  });

export type UseBusinessMenuResult = {
  readonly restaurant: BackendRestaurant | undefined;
  readonly items: readonly BackendMenuItem[];
  readonly isLoading: boolean;
  readonly isError: boolean;
  readonly errorMessage: string | null;
  readonly refetch: () => void;
};

/**
 * Resolves the restaurant owned by a business user (via `business_user_id` on
 * the restaurant list) and loads that restaurant's menu items.
 */
export const useBusinessMenu = (businessUserId?: UserId): UseBusinessMenuResult => {
  const restaurantsQuery = useRestaurants();
  const restaurant = restaurantsQuery.data?.find(
    (candidate) => candidate.business_user_id === businessUserId,
  );
  const menuQuery = useRestaurantMenuItems(restaurant?.id);

  const isError = restaurantsQuery.isError || (restaurant !== undefined && menuQuery.isError);
  const error = restaurantsQuery.error ?? menuQuery.error;

  return {
    restaurant,
    items: menuQuery.data ?? [],
    isLoading: restaurantsQuery.isPending || (restaurant !== undefined && menuQuery.isPending),
    isError,
    errorMessage: isError ? (error?.message ?? 'Could not load the menu.') : null,
    refetch: () => {
      void restaurantsQuery.refetch();
      void menuQuery.refetch();
    },
  };
};
