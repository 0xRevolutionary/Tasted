/**
 * Discovery search endpoint.
 *
 * `GET /api/search/` returns a bare grouped payload (no `{ data }` envelope):
 * each requested entity type gets its own section with pagination metadata.
 * Components must never call this module directly; feature hooks do.
 */

import type { SearchOrdering, SearchResponse, SearchType } from '@/types';
import { apiClient } from './client';

const DEFAULT_PAGE_SIZE = 20;

export type SearchParams = {
  readonly q: string;
  readonly type?: SearchType;
  readonly ordering?: SearchOrdering;
  readonly page?: number;
  readonly page_size?: number;
};

export const searchApi = {
  async search(params: SearchParams, signal?: AbortSignal): Promise<SearchResponse> {
    const response = await apiClient.get<SearchResponse>('/api/search/', {
      params: {
        q: params.q.trim(),
        type: params.type ?? 'all',
        ordering: params.ordering,
        page: params.page ?? 1,
        page_size: params.page_size ?? DEFAULT_PAGE_SIZE,
      },
      signal,
    });

    return response.data;
  },
};
