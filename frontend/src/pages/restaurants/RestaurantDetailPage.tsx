import { useParams } from 'react-router-dom';
import { RoutePlaceholder } from '@/pages/RoutePlaceholder';

export const RestaurantDetailPage = () => {
  const { restaurantId } = useParams<{ restaurantId: string }>();

  return (
    <RoutePlaceholder
      title="Restaurant"
      description={`Route parameter received: ${restaurantId ?? '(none)'}.`}
    />
  );
};
