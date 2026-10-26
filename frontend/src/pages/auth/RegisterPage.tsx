import { paths } from '@/app/router/paths';
import { ButtonLink } from '@/components/ui';
import { RoutePlaceholder } from '@/pages/RoutePlaceholder';

export const RegisterPage = () => (
  <RoutePlaceholder
    title="Create an account"
    description="Food lover and food business registration. Not built yet."
  >
    <ButtonLink to={paths.login} variant="secondary" fullWidth>
      I already have an account
    </ButtonLink>
  </RoutePlaceholder>
);
