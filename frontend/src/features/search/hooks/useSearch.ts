import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { searchApi, type ApiError } from '@/services/api';
import type { SearchResponse } from '@/types';

export const searchKeys = {
  all: ['search'] as const,
  query: (query: string) => ['search', 'query', query] as const,
};

/**
 * Fetches users, posts, and menu items for a non-empty query.
 *
 * Empty/whitespace queries are disabled rather than sent to the API, matching
 * the page's idle state.
 */
export const useSearch = (query: string): UseQueryResult<SearchResponse, ApiError> => {
  const normalizedQuery = query.trim();

  return useQuery<SearchResponse, ApiError>({
    queryKey: searchKeys.query(normalizedQuery),
    queryFn: ({ signal }) => searchApi.search({ q: normalizedQuery }, signal),
    enabled: normalizedQuery.length > 0,
  });
};
