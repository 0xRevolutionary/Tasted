import { Brand } from '@/components/navigation';
import { ButtonLink } from '@/components/ui';
import { paths } from '@/app/router/paths';
import { Outlet } from 'react-router-dom';

/** Layout for the authentication screens. Keeps them clear of app navigation. */
export const AuthLayout = () => (
  <div className="flex min-h-dvh flex-col bg-bg-primary">
    <header className="px-4 py-6">
      <div className="mx-auto w-full max-w-md">
        <Brand />
      </div>
    </header>

    <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-8">
      <Outlet />
    </main>

    <footer className="px-4 pb-8">
      <div className="mx-auto w-full max-w-md">
        <ButtonLink to={paths.discover} variant="ghost" size="sm">
          Continue as a guest
        </ButtonLink>
      </div>
    </footer>
  </div>
);
