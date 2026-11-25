import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { restaurantsApi, type ApiError, type BackendRestaurant } from '@/services/api';

export const restaurantKeys = {
  all: ['restaurants'] as const,
  list: () => ['restaurants', 'list'] as const,
};

/** Fetches every available restaurant from GET /api/restaurant/s/. */
export const useRestaurants = (enabled = true): UseQueryResult<BackendRestaurant[], ApiError> =>
  useQuery<BackendRestaurant[], ApiError>({
    queryKey: restaurantKeys.list(),
    queryFn: () => restaurantsApi.getAllRestaurants(),
    enabled,
  });
