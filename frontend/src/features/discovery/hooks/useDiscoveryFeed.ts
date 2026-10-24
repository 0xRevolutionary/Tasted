import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { discoveryApi, type DiscoveryFeedQuery, type ApiError } from '@/services/api';

/**
 * Example server-state hook. The one query that exists to prove the chain works:
 *
 *   component -> this hook -> discoveryApi -> apiClient -> backend
 *
 * The feed payload is intentionally `unknown`: the Discovery service keeps its
 * response composition internal
 * (docs/engineering/architecture/communication.md:579), so there is nothing
 * honest to type until that contract is defined.
 */
export const discoveryKeys = {
  all: ['discovery'] as const,
  feed: (query?: DiscoveryFeedQuery) => ['discovery', 'feed', query ?? {}] as const,
};

export type UseDiscoveryFeedResult = UseQueryResult<unknown, ApiError>;

export const useDiscoveryFeed = (query?: DiscoveryFeedQuery): UseDiscoveryFeedResult =>
  useQuery({
    queryKey: discoveryKeys.feed(query),
    queryFn: () => discoveryApi.getFeed(query),
  });
