import { paths } from '@/app/router/paths';
import { Link, Outlet } from 'react-router-dom';

const legalLinkClass =
  'font-medium text-[#4d4d4d] underline decoration-[#8bbbc9] decoration-2 underline-offset-2 transition-colors hover:text-[#1a1a1a]';

/**
 * Minimal shell for the public legal pages. It stays outside the authenticated
 * app chrome so the pages work for both signed-in and signed-out visitors.
 */
export const LegalLayout = () => (
  <div className="flex flex-1 flex-col bg-white text-[#1a1a1a]">
    <header className="border-b border-[#dbdbdb]">
      <div className="mx-auto flex w-full max-w-[56rem] items-center justify-between gap-4 px-4 py-3 sm:px-6 tablet:px-8">
        <Link
          to={paths.home}
          aria-label="Tasted home"
          className="flex h-10 shrink-0 items-center overflow-y-hidden"
        >
          <img src="/tasted.svg" alt="Tasted" className="h-28 w-auto max-w-none object-contain" />
        </Link>

        <Link
          to={paths.home}
          className="shrink-0 text-sm font-medium text-[#4d4d4d] hover:text-[#1a1a1a]"
        >
          Back to home
        </Link>
      </div>
    </header>

    <main className="flex-1">
      <Outlet />
    </main>

    <footer className="border-t border-[#dbdbdb]">
      <div className="mx-auto flex w-full max-w-[56rem] flex-col items-center justify-between gap-3 px-4 py-6 text-[0.75rem] text-[#666666] sm:flex-row sm:px-6 sm:text-sm tablet:px-8">
        <p>© {new Date().getFullYear()} Tasted</p>

        <nav
          aria-label="Legal"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
        >
          <Link to={paths.privacy} className={legalLinkClass}>
            Privacy Policy
          </Link>
          <Link to={paths.terms} className={legalLinkClass}>
            Terms of Service
          </Link>
        </nav>
      </div>
    </footer>
  </div>
);
