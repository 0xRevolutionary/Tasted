import { AppHeader, BottomNavigation, SidebarNav } from '@/components/navigation';
import { Outlet } from 'react-router-dom';

/**
 * The application shell: header, desktop side navigation, mobile bottom
 * navigation, and the routed page. Pages render inside `AppLayout` instead of
 * implementing their own navigation
 * (docs/engineering/architecture/frontend.md:10).
 *
 * Mobile viewport: locked to h-dvh max-w-md mx-auto flex flex-col justify-between bg-[#fafafa] overflow-hidden
 */
export const AppLayout = () => (
  <div className="h-dvh max-w-md mx-auto flex flex-col justify-between bg-[#fafafa] overflow-hidden">
    <AppHeader />

    <main className="flex-1 overflow-y-auto pb-20 tablet:pb-8">
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-6 px-4">
        <aside className="hidden w-52 shrink-0 tablet:block">
          <div className="sticky top-14 py-4">
            <SidebarNav />
          </div>
        </aside>

        <section className="min-w-0 flex-1 py-6">
          <Outlet />
        </section>
      </div>
    </main>

    <BottomNavigation />
  </div>
);
