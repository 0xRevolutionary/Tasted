import { paths } from '@/app/router/paths';
import { EmptyState, ErrorMessage } from '@/components/feedback';
import { Skeleton } from '@/components/ui';
import type { BackendRestaurant } from '@/services/api';
import { ChevronRight, MapPin, UtensilsCrossed } from 'lucide-react';
import { Link } from 'react-router-dom';

export type RestaurantListProps = {
  readonly restaurants: readonly BackendRestaurant[];
  readonly isLoading?: boolean;
  readonly errorMessage?: string | null;
  readonly onRetry?: () => void;
};

const formatLocation = (restaurant: BackendRestaurant): string =>
  [restaurant.address, restaurant.city, restaurant.country]
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .join(', ');

const RestaurantRow = ({ restaurant }: { readonly restaurant: BackendRestaurant }) => {
  const location = formatLocation(restaurant);
  const hasDescription =
    restaurant.description !== null &&
    restaurant.description !== undefined &&
    restaurant.description.trim().length > 0;
  const businessUserId = restaurant.business_user_id;
  const hasBusinessProfile =
    businessUserId !== undefined && businessUserId !== null && businessUserId.length > 0;

  const content = (
    <>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-circle bg-bg-selected text-content-brand">
        <UtensilsCrossed size={22} aria-hidden="true" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-m font-semibold text-content-primary">
          {restaurant.name}
        </span>

        {hasDescription ? (
          <span className="line-clamp-2 text-m text-content-tertiary">
            {restaurant.description}
          </span>
        ) : null}

        {location.length > 0 ? (
          <span className="mt-0.5 flex items-center gap-1 text-s text-content-tertiary">
            <MapPin size={14} aria-hidden="true" className="shrink-0" />
            <span className="truncate">{location}</span>
          </span>
        ) : null}
      </span>

      {hasBusinessProfile ? (
        <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-content-tertiary" />
      ) : null}
    </>
  );

  if (!hasBusinessProfile) {
    return <div className="flex items-center gap-3 p-3">{content}</div>;
  }

  return (
    <Link
      to={paths.user(businessUserId)}
      className="flex items-center gap-3 p-3 transition-colors hover:bg-bg-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-border-focus"
    >
      {content}
    </Link>
  );
};

/**
 * Renders all restaurants with explicit loading, empty, and error states.
 * Each row links to the profile of the restaurant's business user, using the
 * restaurant's `business_user_id` rather than its restaurant id.
 */
export const RestaurantList = ({
  restaurants,
  isLoading = false,
  errorMessage = null,
  onRetry,
}: RestaurantListProps) => {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-2" aria-busy="true" aria-label="Loading restaurants">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 p-3">
            <Skeleton className="size-11 shrink-0" rounded="circle" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (errorMessage !== null) {
    return (
      <ErrorMessage title="Could not load restaurants" message={errorMessage} onRetry={onRetry} />
    );
  }

  if (restaurants.length === 0) {
    return (
      <EmptyState
        icon={UtensilsCrossed}
        title="No restaurants yet"
        description="Restaurants will appear here once they join Tasted."
      />
    );
  }

  return (
    <ul className="divide-y divide-[#dbdbdb]">
      {restaurants.map((restaurant) => (
        <li key={restaurant.id}>
          <RestaurantRow restaurant={restaurant} />
        </li>
      ))}
    </ul>
  );
};
