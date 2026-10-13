/**
 * Notification endpoints, owned by the Notifications service.
 *
 * PLACEHOLDER: Notifications is a future domain
 * (docs/product/Domains/00-domains.md:320) and has no documented contract.
 */

import type { ApiEnvelope, Notification, NotificationId, PageQuery } from '@/types';
import { apiClient, requestData } from './client';

export const notificationsApi = {
  list(query?: PageQuery) {
    return requestData(
      apiClient.get<ApiEnvelope<readonly Notification[]>>('/api/notifications', {
        params: query,
      }),
    );
  },

  markRead(notificationId: NotificationId) {
    return requestData(
      apiClient.patch<ApiEnvelope<Notification>>(`/api/notifications/${notificationId}/read`),
    );
  },
};
