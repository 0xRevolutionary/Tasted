import { Brand } from '@/components/navigation';
import { Outlet } from 'react-router-dom';

/** Layout for pages outside the app shell: the index and unmatched routes. */
export const PublicLayout = () => (
  <div className="flex min-h-dvh flex-col bg-bg-primary">
    <header className="px-4 py-6">
      <Brand />
    </header>

    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
      <Outlet />
    </main>
  </div>
);
