import { useParams } from 'react-router-dom';
import { RoutePlaceholder } from '@/pages/RoutePlaceholder';

/** Post detail is the destination of the discovery flow and reads a route param. */
export const PostDetailPage = () => {
  const { postId } = useParams<{ postId: string }>();

  return (
    <RoutePlaceholder
      title="Post"
      description={`Route parameter received: ${postId ?? '(none)'}.`}
    />
  );
};
