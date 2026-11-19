/**
 * Discovery search contract.
 *
 * Mirrors the response from `GET /api/search/` in the Discovery service:
 * search results are grouped by entity type and each section carries its own
 * pagination metadata.
 *
 * Search returns a bare payload (no `{ data }` envelope), and prices/ratings may
 * be `null`, so these types follow the API as-is.
 */

export type SearchEntityType = 'posts' | 'users' | 'menu_items';

export type SearchType = 'all' | SearchEntityType;

export type SearchOrdering =
  | 'newest'
  | 'oldest'
  | 'highest_rated'
  | 'lowest_rated'
  | 'username'
  | 'name'
  | 'price_low'
  | 'price_high';

export type SearchPagination = {
  readonly page: number;
  readonly page_size: number;
  readonly total_items: number;
  readonly total_pages: number;
  readonly has_next: boolean;
  readonly has_previous: boolean;
};

export type SearchUser = {
  readonly id: string;
  readonly username: string;
  readonly bio: string;
  readonly avatar_url: string;
  readonly follower_count: number;
  readonly role: string;
  readonly cuisine_preferences: readonly string[];
  readonly language_preferences: readonly string[];
  readonly price_range_preferences: readonly number[];
};

export type SearchPost = {
  readonly id: string;
  readonly user_id: string;
  readonly restaurant_id: string;
  readonly menu_item_id: string | null;
  readonly caption: string;
  readonly photo_url: string;
  readonly rating: number | null;
  readonly author_name: string;
  readonly author_avatar_url: string;
  readonly restaurant_name: string;
  readonly menu_item_name: string;
  readonly published_at: string;
};

export type SearchMenuItem = {
  readonly id: string;
  readonly restaurant_id: string | null;
  readonly name: string;
  readonly description: string;
  readonly category: string;
  readonly photo_url: string;
  /** DRF serializes DecimalField values as strings. */
  readonly price: string | null;
  readonly is_active: boolean;
};

export type SearchResultSection<T> = {
  readonly items: readonly T[];
  readonly pagination: SearchPagination;
};

export type SearchResponse = {
  readonly query: string;
  readonly types: readonly SearchEntityType[];
  readonly results: {
    readonly posts?: SearchResultSection<SearchPost>;
    readonly users?: SearchResultSection<SearchUser>;
    readonly menu_items?: SearchResultSection<SearchMenuItem>;
  };
};
