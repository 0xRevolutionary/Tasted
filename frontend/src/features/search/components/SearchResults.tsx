import { MenuItemSearchCard } from '@/features/search/components/MenuItemSearchCard';
import { PostSearchCard } from '@/features/search/components/PostSearchCard';
import { SearchSection } from '@/features/search/components/SearchSection';
import { UserSearchCard } from '@/features/search/components/UserSearchCard';
import type { SearchResponse } from '@/types';

export type SearchResultsProps = {
  readonly data: SearchResponse;
};

/**
 * Grouped search results in the product order: users, posts, menu items.
 * Empty sections are omitted; the page owns the global empty state.
 */
export const SearchResults = ({ data }: SearchResultsProps) => {
  const users = data.results.users;
  const posts = data.results.posts;
  const menuItems = data.results.menu_items;

  return (
    <div
      className="flex flex-col gap-8"
      role="region"
      aria-label="Search results"
      aria-live="polite"
    >
      {users !== undefined && users.items.length > 0 ? (
        <SearchSection title="Users" total={users.pagination.total_items}>
          {users.items.map((user) => (
            <li key={user.id}>
              <UserSearchCard user={user} />
            </li>
          ))}
        </SearchSection>
      ) : null}

      {posts !== undefined && posts.items.length > 0 ? (
        <SearchSection title="Posts" total={posts.pagination.total_items}>
          {posts.items.map((post) => (
            <li key={post.id}>
              <PostSearchCard post={post} />
            </li>
          ))}
        </SearchSection>
      ) : null}

      {menuItems !== undefined && menuItems.items.length > 0 ? (
        <SearchSection title="Menu items" total={menuItems.pagination.total_items}>
          {menuItems.items.map((item) => (
            <li key={item.id}>
              <MenuItemSearchCard item={item} />
            </li>
          ))}
        </SearchSection>
      ) : null}
    </div>
  );
};
