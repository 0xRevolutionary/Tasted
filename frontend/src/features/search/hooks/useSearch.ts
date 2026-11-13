import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { searchApi, type ApiError } from '@/services/api';
import type { SearchOrdering, SearchResponse, SearchType } from '@/types';

export type UseSearchOptions = {
  readonly q: string;
  readonly type: SearchType;
  readonly ordering?: SearchOrdering;
  readonly page?: number;
  readonly pageSize: number;
};

export const searchKeys = {
  all: ['search'] as const,
  query: (options: UseSearchOptions) =>
    [
      'search',
      'query',
      {
        q: options.q.trim(),
        type: options.type,
        ordering: options.ordering ?? null,
        page: options.page ?? 1,
        pageSize: options.pageSize,
      },
    ] as const,
};

/**
 * Fetches search results for a non-empty query.
 *
 * Empty/whitespace queries are disabled rather than sent to the API, matching
 * the page's idle state.
 */
export const useSearch = ({
  q,
  type,
  ordering,
  page = 1,
  pageSize,
}: UseSearchOptions): UseQueryResult<SearchResponse, ApiError> => {
  const normalizedQuery = q.trim();

  return useQuery<SearchResponse, ApiError>({
    queryKey: searchKeys.query({ q: normalizedQuery, type, ordering, page, pageSize }),
    queryFn: ({ signal }) =>
      searchApi.search({ q: normalizedQuery, type, ordering, page, page_size: pageSize }, signal),
    enabled: normalizedQuery.length > 0,
  });
};
