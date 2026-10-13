/**
 * Discovery endpoints, owned by the Discovery service.
 *
 * PLACEHOLDER: the response composition is explicitly internal to Discovery
 * (docs/engineering/architecture/communication.md:579), so the feed item type is
 * not modelled yet. See src/features/discovery.
 */

import type { ApiEnvelope, MenuItem, PageQuery, Restaurant } from '@/types';
import { apiClient, requestData } from './client';

export type DiscoveryFeedQuery = PageQuery;

export const discoveryApi = {
  getFeed(query?: DiscoveryFeedQuery) {
    return requestData(
      apiClient.get<ApiEnvelope<unknown>>('/api/discovery/feed', { params: query }),
    );
  },

  getRestaurants(query?: PageQuery) {
    return requestData(
      apiClient.get<ApiEnvelope<readonly Restaurant[]>>('/api/discovery/restaurants', {
        params: query,
      }),
    );
  },

  getMenuItems(query?: PageQuery) {
    return requestData(
      apiClient.get<ApiEnvelope<readonly MenuItem[]>>('/api/discovery/menu-items', {
        params: query,
      }),
    );
  },
};
