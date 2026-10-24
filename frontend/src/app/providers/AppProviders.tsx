import { AuthProvider } from '@/app/providers/AuthProvider';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { type ReactNode } from 'react';

/**
 * Composition of every global provider, in the order the application requires:
 *
 *   main.tsx -> App -> AppProviders -> Router -> Layouts -> Pages
 *
 * RouterProvider renders the router, which is why it sits innermost.
 */
export const AppProviders = ({ children }: { children: ReactNode }) => (
  <QueryProvider>
    <AuthProvider>{children}</AuthProvider>
  </QueryProvider>
);
