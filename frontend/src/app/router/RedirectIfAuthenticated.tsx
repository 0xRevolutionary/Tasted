import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { Skeleton } from '@/components/ui';
import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';

/**
 * Public-route gate.
 *
 * Redirects authenticated users to the authenticated home page (`paths.homeAuthed`)
 * so they cannot see the landing or auth screens while signed in. Shows a loading
 * state while the session is being verified.
 */
export const RedirectIfAuthenticated = ({ children }: { children: ReactNode }) => {
  const { status } = useAuth();

  if (status === 'loading') {
    return (
      <div className="flex flex-col gap-3" aria-busy="true" aria-label="Checking session">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" rounded="s" />
      </div>
    );
  }

  if (status === 'authenticated') {
    return <Navigate to={paths.homeAuthed} replace />;
  }

  return <>{children}</>;
};
