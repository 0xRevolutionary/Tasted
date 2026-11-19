import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { Skeleton } from '@/components/ui';
import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';

/**
 * Route-level authentication gate.
 *
 * Redirects unauthenticated users to the public landing page (`paths.home`) and
 * shows a loading state while the session is being verified. This is a routing
 * affordance, not a security control: the API remains the authority on who may
 * read or write a resource.
 */
export const RequireAuth = ({ children }: { children: ReactNode }) => {
  const { status } = useAuth();

  if (status === 'loading') {
    return (
      <div className="flex flex-col gap-3" aria-busy="true" aria-label="Checking session">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" rounded="s" />
      </div>
    );
  }

  if (status !== 'authenticated') {
    return <Navigate to={paths.login} replace />;
  }

  return <>{children}</>;
};
