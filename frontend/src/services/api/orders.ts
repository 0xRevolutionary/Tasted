/**
 * Order endpoints, owned by the Restaurant service.
 *
 * The service returns bare payloads (no envelope). Creating an order lives in
 * `restaurantsApi.createOrder`.
 */

import type { Order, OrderId } from '@/types';
import { apiClient } from './client';

export type CompleteOrderResponse = {
  readonly status?: string;
};

const requestBare = async <T>(request: Promise<import('axios').AxiosResponse<T>>): Promise<T> => {
  const response = await request;
  return response.data;
};

export const ordersApi = {
  /** GET /api/restaurant/get-order/ -> orders placed by the current user */
  myOrders(): Promise<readonly Order[]> {
    return requestBare(apiClient.get<readonly Order[]>('/api/restaurant/get-order/'));
  },

  /** GET /api/restaurant/restaurant-orders/ -> orders placed at the current business's restaurant */
  restaurantOrders(): Promise<readonly Order[]> {
    return requestBare(apiClient.get<readonly Order[]>('/api/restaurant/restaurant-orders/'));
  },

  /** DELETE /api/restaurant/restaurant-orders/?order_id=<id> -> mark as done (delete) */
  complete(orderId: OrderId): Promise<CompleteOrderResponse> {
    return requestBare(
      apiClient.delete<CompleteOrderResponse>('/api/restaurant/restaurant-orders/', {
        params: { order_id: orderId },
      }),
    );
  },
};
