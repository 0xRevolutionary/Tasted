import { RoutePlaceholder } from '@/pages/RoutePlaceholder';
import { paths } from '@/app/router/paths';
import { ButtonLink } from '@/components/ui';

export const LoginPage = () => (
  <RoutePlaceholder
    title="Sign in"
    description="No form yet. The authentication flow is built with the auth feature."
  >
    <ButtonLink to={paths.register} variant="secondary" fullWidth>
      Create an account
    </ButtonLink>
  </RoutePlaceholder>
);
