import { useParams } from 'react-router-dom';
import { RoutePlaceholder } from '@/pages/RoutePlaceholder';

export const UserProfilePage = () => {
  const { userId } = useParams<{ userId: string }>();

  return (
    <RoutePlaceholder
      title="Profile"
      description={`Route parameter received: ${userId ?? '(none)'}.`}
    />
  );
};
