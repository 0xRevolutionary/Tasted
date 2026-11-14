import { EmptyState, ErrorMessage } from '@/components/feedback';
import { Skeleton } from '@/components/ui';
import { MenuItemPostCard } from '@/features/restaurants/components/MenuItemPostCard';
import { useBusinessMenu } from '@/features/restaurants/hooks/useBusinessMenu';
import { formatMenuPrice } from '@/features/restaurants/utils/format';
import { toPublicMediaUrl, type BackendMenuItem } from '@/services/api';
import type { UserId } from '@/types';
import { ImageOff, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';

export type BusinessMenuSectionProps = {
  readonly businessUserId?: UserId;
  readonly businessName?: string;
  readonly businessAvatarUrl?: string;
};

const MenuItemCard = ({
  item,
  onSelect,
}: {
  readonly item: BackendMenuItem;
  readonly onSelect: (item: BackendMenuItem) => void;
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const hasPhoto =
    item.photo_url !== null &&
    item.photo_url !== undefined &&
    item.photo_url.trim().length > 0 &&
    !imageFailed;
  const price = formatMenuPrice(item.price);

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      aria-label={`View ${item.name}`}
      className="flex h-full w-full cursor-pointer gap-3 rounded-m border border-border-primary bg-white p-3 text-left shadow-l1 transition-colors hover:bg-bg-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-border-focus"
    >
      <span className="size-20 shrink-0 overflow-hidden rounded-s bg-bg-hover">
        {hasPhoto ? (
          <img
            src={toPublicMediaUrl(item.photo_url ?? '')}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
            onError={() => {
              setImageFailed(true);
            }}
          />
        ) : (
          <span className="flex size-full items-center justify-center text-content-tertiary">
            {imageFailed ? (
              <ImageOff size={22} aria-hidden="true" />
            ) : (
              <UtensilsCrossed size={22} aria-hidden="true" />
            )}
          </span>
        )}
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex min-w-0 items-baseline justify-between gap-2">
          <span className="truncate text-m font-semibold text-content-primary">{item.name}</span>
          {price !== null ? (
            <span className="shrink-0 text-m font-semibold text-content-primary">{price}</span>
          ) : null}
        </span>

        {item.description !== null &&
        item.description !== undefined &&
        item.description.trim().length > 0 ? (
          <span className="line-clamp-2 text-m text-content-tertiary">{item.description}</span>
        ) : null}

        <span className="mt-auto flex flex-wrap items-center gap-2">
          {item.category !== null &&
          item.category !== undefined &&
          item.category.trim().length > 0 ? (
            <span className="rounded-pill bg-bg-selected px-2 py-0.5 text-xs text-content-brand">
              {item.category}
            </span>
          ) : null}

          {item.available === false ? (
            <span className="rounded-pill bg-bg-negative-subtle px-2 py-0.5 text-xs text-content-negative">
              Unavailable
            </span>
          ) : null}
        </span>
      </span>
    </button>
  );
};

const MenuSkeleton = () => (
  <div
    className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    aria-busy="true"
    aria-label="Loading menu items"
  >
    {Array.from({ length: 4 }).map((_, index) => (
      <div key={index} className="flex gap-3 rounded-m border border-border-primary p-3">
        <Skeleton className="size-20 shrink-0" rounded="s" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
    ))}
  </div>
);

/**
 * Menu section for a food-business profile.
 *
 * Resolves the restaurant owned by `businessUserId` and lists every item from
 * GET /api/restaurant/menu/items/?resto_id=<restaurantId>. Selecting an item
 * opens a post-style card with the ordering action.
 */
export const BusinessMenuSection = ({
  businessUserId,
  businessName,
  businessAvatarUrl,
}: BusinessMenuSectionProps) => {
  const { restaurant, items, isLoading, isError, errorMessage, refetch } =
    useBusinessMenu(businessUserId);
  const [selectedItem, setSelectedItem] = useState<BackendMenuItem | null>(null);

  return (
    <>
      <section aria-label="Menu" className="w-full px-2 py-4 tablet:px-6">
        {isLoading ? <MenuSkeleton /> : null}

        {!isLoading && isError ? (
          <ErrorMessage
            title="Could not load the menu"
            message={errorMessage ?? 'Please try again.'}
            onRetry={refetch}
          />
        ) : null}

        {!isLoading && !isError && restaurant === undefined ? (
          <EmptyState
            icon={UtensilsCrossed}
            title="No restaurant yet"
            description="This business has not registered a restaurant yet."
          />
        ) : null}

        {!isLoading && !isError && restaurant !== undefined && items.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossed}
            title="No menu items yet"
            description="Menu items will appear here once the business adds them."
          />
        ) : null}

        {!isLoading && !isError && items.length > 0 ? (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <li key={item.id}>
                <MenuItemCard item={item} onSelect={setSelectedItem} />
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {selectedItem !== null && restaurant !== undefined ? (
        <MenuItemPostCard
          item={selectedItem}
          restaurant={restaurant}
          businessName={businessName ?? restaurant.name}
          businessAvatarUrl={businessAvatarUrl}
          onClose={() => {
            setSelectedItem(null);
          }}
        />
      ) : null}
    </>
  );
};
