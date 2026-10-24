import { paths } from '@/app/router/paths';
import { ButtonLink } from '@/components/ui';
import { RoutePlaceholder } from '@/pages/RoutePlaceholder';

export const NotFoundPage = () => (
  <RoutePlaceholder title="Page not found" description="That route does not exist.">
    <ButtonLink to={paths.discover} variant="secondary">
      Back to discover
    </ButtonLink>
  </RoutePlaceholder>
);
