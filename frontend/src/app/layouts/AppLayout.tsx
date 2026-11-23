import { paths } from '@/app/router/paths';
import { AppHeader, BottomNavigation, SidebarNav } from '@/components/navigation';
import { Link, Outlet } from 'react-router-dom';

const legalLinkClass =
  'font-medium text-content-tertiary underline decoration-border-secondary decoration-2 underline-offset-2 transition-colors hover:text-content-primary';

/**
 * The application shell: header, desktop side navigation, mobile bottom
 * navigation, and the routed page. Pages render inside `AppLayout` instead of
 * implementing their own navigation
 * (docs/engineering/architecture/frontend.md:10).
 */
export const AppLayout = () => (
  <div className="flex h-dvh w-full flex-col justify-between overflow-hidden bg-[#fafafa]">
    <AppHeader />

    <main className="flex w-full flex-1 flex-col overflow-y-auto pb-20 tablet:pb-8">
      <div className="mx-auto flex w-full max-w-[72rem] flex-1 gap-6 px-3 sm:px-4">
        <aside className="hidden w-52 shrink-0 tablet:block">
          <div className="sticky top-14 py-4">
            <SidebarNav />
          </div>
        </aside>

        <section className="min-w-0 w-full flex-1 py-4 tablet:py-6">
          <Outlet />
        </section>
      </div>

      <footer className="border-t border-border-primary px-3 py-4 sm:px-4">
        <div className="mx-auto flex w-full max-w-[72rem] flex-col items-center justify-between gap-2 text-s text-content-tertiary sm:flex-row">
          <p>© {new Date().getFullYear()} Tasted</p>
          <nav aria-label="Legal" className="flex items-center gap-4">
            <Link to={paths.privacy} className={legalLinkClass}>
              Privacy Policy
            </Link>
            <Link to={paths.terms} className={legalLinkClass}>
              Terms of Service
            </Link>
          </nav>
        </div>
      </footer>
    </main>

    <BottomNavigation />
  </div>
);
