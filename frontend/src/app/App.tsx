import { AppProviders } from '@/app/providers/AppProviders';
import { AppRouter } from '@/app/router/AppRouter';

/**
 * Application composition:
 *
 *   main.tsx -> App -> AppProviders -> Router -> Layouts -> Pages
 */
export const App = () => (
  <AppProviders>
    <AppRouter />
  </AppProviders>
);
