import { paths } from '@/app/router/paths';
import { Brand } from '@/components/navigation/Brand';
import { ButtonLink } from '@/components/ui';
import { Search } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AppHeader = () => (
  <header className="sticky top-0 z-30 border-b border-border-primary bg-surface-l0/90 backdrop-blur">
    <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-4 px-4">
      <Brand />

      <div className="ml-auto flex items-center gap-2">
        <Link
          to={paths.search}
          aria-label="Search"
          className="flex size-11 items-center justify-center rounded-control text-content-tertiary transition-colors hover:bg-bg-hover hover:text-content-primary"
        >
          <Search size={20} aria-hidden />
        </Link>

        <ButtonLink to={paths.login} variant="secondary" size="sm">
          Sign in
        </ButtonLink>
      </div>
    </div>
  </header>
);
