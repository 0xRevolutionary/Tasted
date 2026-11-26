import { Button } from '@/components/ui';
import { MenuItemSearchCard } from '@/features/search/components/MenuItemSearchCard';
import { PostSearchCard } from '@/features/search/components/PostSearchCard';
import { SearchSection } from '@/features/search/components/SearchSection';
import { UserSearchCard } from '@/features/search/components/UserSearchCard';
import type { SearchEntityType, SearchResponse, SearchType } from '@/types';

export type SearchResultsProps = {
  readonly data: SearchResponse;
  readonly type: SearchType;
  readonly onSelectType: (type: SearchEntityType) => void;
  /** restaurant id -> owning business user id, used to link menu item cards. */
  readonly restaurantOwners?: ReadonlyMap<string, string>;
};

/**
 * Grouped results in the product order: users, posts, menu items.
 *
 * The "All" view shows every non-empty section with a "See all" action. A
 * filtered view renders only the selected section.
 */
export const SearchResults = ({
  data,
  type,
  onSelectType,
  restaurantOwners,
}: SearchResultsProps) => {
  const users = data.results.users;
  const posts = data.results.posts;
  const menuItems = data.results.menu_items;

  const seeAll = (target: SearchEntityType) => (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => {
        onSelectType(target);
      }}
    >
      See all
    </Button>
  );

  return (
    <div
      className="flex flex-col gap-8"
      role="region"
      aria-label="Search results"
      aria-live="polite"
    >
      {type === 'all' || type === 'users' ? (
        users !== undefined && users.items.length > 0 ? (
          <SearchSection
            title="Users"
            rendered={users.items.length}
            total={users.pagination.total_items}
            action={type === 'all' ? seeAll('users') : undefined}
          >
            {users.items.map((user) => (
              <li key={user.id}>
                <UserSearchCard user={user} />
              </li>
            ))}
          </SearchSection>
        ) : null
      ) : null}

      {type === 'all' || type === 'posts' ? (
        posts !== undefined && posts.items.length > 0 ? (
          <SearchSection
            title="Posts"
            rendered={posts.items.length}
            total={posts.pagination.total_items}
            action={type === 'all' ? seeAll('posts') : undefined}
          >
            {posts.items.map((post) => (
              <li key={post.id}>
                <PostSearchCard post={post} />
              </li>
            ))}
          </SearchSection>
        ) : null
      ) : null}

      {type === 'all' || type === 'menu_items' ? (
        menuItems !== undefined && menuItems.items.length > 0 ? (
          <SearchSection
            title="Menu items"
            rendered={menuItems.items.length}
            total={menuItems.pagination.total_items}
            action={type === 'all' ? seeAll('menu_items') : undefined}
          >
            {menuItems.items.map((item) => (
              <li key={item.id}>
                <MenuItemSearchCard
                  item={item}
                  ownerUserId={
                    item.restaurant_id === null ? null : restaurantOwners?.get(item.restaurant_id)
                  }
                />
              </li>
            ))}
          </SearchSection>
        ) : null
      ) : null}
    </div>
  );
};
