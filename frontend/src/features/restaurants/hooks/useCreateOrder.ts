import { useMutation, type UseMutationResult } from '@tanstack/react-query';

import { restaurantsApi, type ApiError } from '@/services/api';
import type { MenuItemId, RestaurantId } from '@/types';

export type CreateOrderInput = {
  readonly restaurantId: RestaurantId;
  readonly itemId: MenuItemId;
};

export type CreateOrderResponse = {
  readonly 'order-created-id': string;
};

/** Submits an order request for a menu item to the restaurant service. */
export const useCreateOrder = (): UseMutationResult<
  CreateOrderResponse,
  ApiError,
  CreateOrderInput
> =>
  useMutation<CreateOrderResponse, ApiError, CreateOrderInput>({
    mutationFn: ({ restaurantId, itemId }) => restaurantsApi.createOrder(restaurantId, itemId),
  });
