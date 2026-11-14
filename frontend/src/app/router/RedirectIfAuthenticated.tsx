import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import {
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
  ButtonLink,
  Skeleton,
} from '@/components/ui';
import { Outlet } from 'react-router-dom';
import type { ReactNode } from 'react';

/**
 * Route-level authentication gate
 * (docs/engineering/architecture/frontend.md:9.2).
 *
 * Renders an inline notice instead of redirecting so every route stays reachable
 * and testable while the authentication flow does not exist. Tightening this to a
 * redirect to `paths.login` is a change local to this file.
 *
 * This is a routing affordance, not a security control: the API remains the
 * authority on who may read or write a resource.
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

  if (status == 'authenticated') {
    return <Navigate to={paths.homeAuthed} replace />
  }

  return <>{children}</>;
};

/** Pathless layout route form of the guard, so several routes can share it. */
export const RedirectIfAuthenticated = () => (
  <RequireAuth>
    <Outlet />
  </RequireAuth>
);
