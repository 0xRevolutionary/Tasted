import { useEffect, useMemo } from 'react';
import { EmptyState, ErrorMessage } from '@/components/feedback';
import { useRestaurants } from '@/features/restaurants/hooks/useRestaurants';
import {
  DEFAULT_SEARCH_ORDERING,
  SearchBar,
  SearchPagination,
  SearchResults,
  SearchResultsSkeleton,
  SearchSortSelect,
  SearchTypeFilter,
  getSearchPageSize,
  useSearch,
  useSearchState,
} from '@/features/search';
import type { SearchResponse } from '@/types';
import { Search as SearchIcon } from 'lucide-react';

const hasResults = (data: SearchResponse): boolean =>
  (data.results.users?.items.length ?? 0) > 0 ||
  (data.results.posts?.items.length ?? 0) > 0 ||
  (data.results.menu_items?.items.length ?? 0) > 0;

/**
 * Discovery-owned search screen.
 *
 * Flow: SearchBar + filters -> useSearchState (URL + debounce) -> useSearch
 * -> searchApi -> GET /api/search/ -> grouped result cards.
 */
export const SearchPage = () => {
  const { input, setInput, query, type, ordering, page, setType, setOrdering, setPage } =
    useSearchState();
  const pageSize = getSearchPageSize(type);
  const { data, error, isPending, isError, refetch } = useSearch({
    q: query,
    type,
    ordering,
    page,
    pageSize,
  });

  const hasQuery = query.trim().length > 0;
  const needsRestaurantOwners = hasQuery && (type === 'all' || type === 'menu_items');
  const { data: restaurants } = useRestaurants(needsRestaurantOwners);

  const restaurantOwners = useMemo(() => {
    const owners = new Map<string, string>();
    for (const restaurant of restaurants ?? []) {
      if (restaurant.business_user_id) {
        owners.set(restaurant.id, restaurant.business_user_id);
      }
    }
    return owners;
  }, [restaurants]);

  const isEmpty = data !== undefined && !hasResults(data);
  const activeSection = data !== undefined && type !== 'all' ? data.results[type] : undefined;

  useEffect(() => {
    if (activeSection === undefined) {
      return;
    }

    const totalPages = Math.max(activeSection.pagination.total_pages, 1);

    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [activeSection, page, setPage]);

  return (
    <div className="mx-auto flex w-full max-w-[48rem] flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-heading-m text-content-primary">Search</h1>
        <p className="text-l text-content-tertiary">
          Find people, posts, and dishes across Tasted.
        </p>
      </header>

      <SearchBar value={input} onChange={setInput} />

      <div className="flex flex-col gap-3 tablet:flex-row tablet:items-center tablet:justify-between">
        <SearchTypeFilter value={type} onChange={setType} />

        {type !== 'all' ? (
          <SearchSortSelect
            type={type}
            value={ordering ?? DEFAULT_SEARCH_ORDERING[type]}
            onChange={setOrdering}
          />
        ) : null}
      </div>

      {!hasQuery ? (
        <EmptyState
          icon={SearchIcon}
          title="Start searching"
          description="Search for a username, a dish, a restaurant, or something you remember from a post."
        />
      ) : null}

      {hasQuery && isPending ? <SearchResultsSkeleton type={type} /> : null}

      {hasQuery && isError && error !== null ? (
        <ErrorMessage
          message={
            <>
              {error.message}
              {error.isNetworkError
                ? ' Check the Discovery service and the Vite /api/search proxy.'
                : null}
            </>
          }
          onRetry={() => {
            void refetch();
          }}
        />
      ) : null}

      {hasQuery && data !== undefined && !isPending && !isError && isEmpty ? (
        <EmptyState
          icon={SearchIcon}
          title={`No results for “${query}”`}
          description="Try a different name, dish, or keyword."
        />
      ) : null}

      {hasQuery && data !== undefined && !isPending && !isError && !isEmpty ? (
        <>
          <SearchResults
            data={data}
            type={type}
            onSelectType={setType}
            restaurantOwners={restaurantOwners}
          />

          {activeSection !== undefined ? (
            <SearchPagination
              page={activeSection.pagination.page}
              totalPages={activeSection.pagination.total_pages}
              hasNext={activeSection.pagination.has_next}
              hasPrevious={activeSection.pagination.has_previous}
              onPageChange={setPage}
            />
          ) : null}
        </>
      ) : null}
    </div>
  );
};
