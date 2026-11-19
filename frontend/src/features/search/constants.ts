import type { SearchEntityType, SearchOrdering, SearchType } from '@/types';

export type SearchOption<TValue extends string> = {
  readonly value: TValue;
  readonly label: string;
};

export const SEARCH_TYPE_OPTIONS: readonly SearchOption<SearchType>[] = [
  { value: 'all', label: 'All' },
  { value: 'users', label: 'Users' },
  { value: 'posts', label: 'Posts' },
  { value: 'menu_items', label: 'Menu items' },
];

/** The All view previews a small number of results per entity type. */
export const ALL_RESULTS_PAGE_SIZE = 5;

/** A filtered view uses a larger page for its single result section. */
export const FILTERED_RESULTS_PAGE_SIZE = 15;

export const getSearchPageSize = (type: SearchType): number =>
  type === 'all' ? ALL_RESULTS_PAGE_SIZE : FILTERED_RESULTS_PAGE_SIZE;

export const SEARCH_ORDERING_OPTIONS: Record<
  SearchEntityType,
  readonly SearchOption<SearchOrdering>[]
> = {
  posts: [
    { value: 'newest', label: 'Newest' },
    { value: 'oldest', label: 'Oldest' },
    { value: 'highest_rated', label: 'Highest rated' },
    { value: 'lowest_rated', label: 'Lowest rated' },
  ],
  users: [
    { value: 'username', label: 'Username' },
    { value: 'newest', label: 'Newest' },
    { value: 'oldest', label: 'Oldest' },
  ],
  menu_items: [
    { value: 'name', label: 'Name' },
    { value: 'price_low', label: 'Price: low to high' },
    { value: 'price_high', label: 'Price: high to low' },
    { value: 'newest', label: 'Newest' },
    { value: 'oldest', label: 'Oldest' },
  ],
};

export const DEFAULT_SEARCH_ORDERING: Record<SearchEntityType, SearchOrdering> = {
  posts: 'newest',
  users: 'username',
  menu_items: 'name',
};

export const isSearchType = (value: string | null): value is SearchType =>
  SEARCH_TYPE_OPTIONS.some((option) => option.value === value);

export const isSearchOrdering = (
  type: SearchEntityType,
  value: string | null,
): value is SearchOrdering =>
  SEARCH_ORDERING_OPTIONS[type].some((option) => option.value === value);
