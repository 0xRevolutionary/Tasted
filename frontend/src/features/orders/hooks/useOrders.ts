import { getAccessToken } from '@/lib/auth-token';
import { ordersApi, restaurantsApi, type ApiError } from '@/services/api';
import type { MenuItemId, Order, OrderId, RestaurantId } from '@/types';
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query';

export const orderKeys = {
  all: ['orders'] as const,
  mine: () => ['orders', 'mine'] as const,
  restaurant: () => ['orders', 'restaurant'] as const,
};

export type CreateOrderInput = {
  readonly restaurantId: RestaurantId;
  readonly menuItemId: MenuItemId;
};

type CreateOrderResponse = {
  readonly 'order-created-id': OrderId;
};

/** Orders the authenticated user has placed. */
export const useMyOrders = (enabled = true): UseQueryResult<readonly Order[], ApiError> => {
  const hasToken = getAccessToken() !== null;

  return useQuery<readonly Order[], ApiError>({
    queryKey: orderKeys.mine(),
    queryFn: () => ordersApi.myOrders(),
    enabled: enabled && hasToken,
  });
};

/** Orders placed at the authenticated business user's restaurant. */
export const useRestaurantOrders = (enabled = true): UseQueryResult<readonly Order[], ApiError> => {
  const hasToken = getAccessToken() !== null;

  return useQuery<readonly Order[], ApiError>({
    queryKey: orderKeys.restaurant(),
    queryFn: () => ordersApi.restaurantOrders(),
    enabled: enabled && hasToken,
  });
};

/** Places an order for a menu item shown on a post. */
export const useCreateOrder = (): UseMutationResult<
  CreateOrderResponse,
  ApiError,
  CreateOrderInput
> => {
  const queryClient = useQueryClient();

  return useMutation<CreateOrderResponse, ApiError, CreateOrderInput>({
    mutationFn: ({ restaurantId, menuItemId }) =>
      restaurantsApi.createOrder(restaurantId, menuItemId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.mine() });
    },
  });
};

/** Marks a restaurant order as done by deleting it. */
export const useCompleteOrder = (): UseMutationResult<
  { readonly status?: string },
  ApiError,
  OrderId
> => {
  const queryClient = useQueryClient();

  return useMutation<{ readonly status?: string }, ApiError, OrderId>({
    mutationFn: (orderId) => ordersApi.complete(orderId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.restaurant() });
    },
  });
};
