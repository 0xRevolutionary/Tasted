import { Card } from '@/components/ui';
import { RestaurantList } from '@/features/restaurants/components/RestaurantList';
import { useRestaurants } from '@/features/restaurants/hooks/useRestaurants';
import { UtensilsCrossed } from 'lucide-react';

/**
 * Lists every restaurant returned by GET /api/restaurant/s/.
 *
 * Flow: useRestaurants -> restaurantsApi.getAllRestaurants -> RestaurantList,
 * which owns the loading, empty, and error states.
 */
export const RestaurantsPage = () => {
  const { data: restaurants = [], isPending, isError, error, refetch } = useRestaurants();

  return (
    <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-4 px-2 pb-8 tablet:px-6">
      <header className="flex items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-circle bg-bg-selected text-content-brand">
          <UtensilsCrossed size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-heading-m font-semibold text-content-primary">Restaurants</h1>
          <p className="text-m text-content-tertiary">Browse every restaurant on Tasted.</p>
        </div>
      </header>

      <Card>
        <RestaurantList
          restaurants={restaurants}
          isLoading={isPending}
          errorMessage={isError ? error.message : null}
          onRetry={() => {
            void refetch();
          }}
        />
      </Card>
    </div>
  );
};
