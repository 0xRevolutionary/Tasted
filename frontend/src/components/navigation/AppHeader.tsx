import { useAuth } from '@/app/providers/AuthProvider';
import { paths } from '@/app/router/paths';
import { Brand } from '@/components/navigation/Brand';
import { ButtonLink } from '@/components/ui';
import { cn } from '@/lib/cn';
import { Search, User } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';

export const AppHeader = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const isProfileActive =
    location.pathname === paths.profile || location.pathname.startsWith('/user/');

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border-primary bg-white/90 backdrop-blur-s">
      <div className="mx-auto flex h-14 w-full max-w-[72rem] items-center justify-between gap-4 px-4">
        <Brand />

        <div className="ml-auto flex items-center gap-2">
          <Link
            to={paths.search}
            aria-label="Search"
            className="flex size-10 items-center justify-center rounded-s text-content-tertiary transition-colors hover:bg-bg-hover hover:text-content-primary"
          >
            <Search size={20} aria-hidden />
          </Link>

          <NavLink
            to={paths.profile}
            aria-label="Profile"
            className={({ isActive }) =>
              cn(
                'flex min-h-9 items-center gap-1.5 rounded-s px-3 text-m font-semibold transition-colors',
                isActive || isProfileActive
                  ? 'bg-bg-selected text-content-brand'
                  : 'text-content-secondary hover:bg-bg-hover hover:text-content-primary',
              )
            }
          >
            <User size={18} aria-hidden />
            <span>Profile</span>
          </NavLink>

          {!isAuthenticated ? (
            <ButtonLink to={paths.login} variant="secondary" size="sm">
              Sign in
            </ButtonLink>
          ) : null}
        </div>
      </div>
    </header>
  );
};
