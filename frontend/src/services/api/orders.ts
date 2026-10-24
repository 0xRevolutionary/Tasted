/**
 * Order request endpoints, owned by the Restaurant service.
 *
 * PLACEHOLDER: orders are a concept in the product documents but no order
 * contract exists yet (docs/product/features/ordering.md).
 */

import type { ApiEnvelope, PageQuery, RestaurantId } from '@/types';
import { apiClient, requestData } from './client';

export type OrderRequestId = string;

export const ordersApi = {
  list(query?: PageQuery) {
    return requestData(
      apiClient.get<ApiEnvelope<readonly OrderRequestId[]>>('/api/order-requests', {
        params: query,
      }),
    );
  },

  getOrderRequest(orderRequestId: OrderRequestId) {
    return requestData(
      apiClient.get<ApiEnvelope<unknown>>(`/api/order-requests/${orderRequestId}`),
    );
  },

  createForRestaurant(restaurantId: RestaurantId) {
    return requestData(
      apiClient.post<ApiEnvelope<OrderRequestId>>(
        `/api/restaurants/${restaurantId}/order-requests`,
      ),
    );
  },
};
