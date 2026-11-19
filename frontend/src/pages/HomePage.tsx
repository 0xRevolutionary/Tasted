import { paths } from '@/app/router/paths';
import { Link } from 'react-router-dom';

export const HomePage = () => (
  <div className="min-h-dvh w-full bg-white text-[#1a1a1a]">
    {/* Top Hero Section (soft #8bbbc9/25 background with rounded bottom corners like screenshot 1) */}
    <div className="w-full rounded-b-[28px] bg-[#8bbbc9]/25 px-6 pb-16 pt-6 sm:px-12 tablet:px-16 tablet:pb-24">
      {/* Minimal Navbar: Logo top-left, Log in & Register (#8bbbc9) top-right */}
      <header className="mx-auto flex w-full max-w-[1280px] items-center justify-between">
        <Link
          to={paths.home}
          aria-label="Tasted home"
          className="flex h-12 items-center overflow-y-hidden transition-opacity hover:opacity-80"
        >
          <img src="/tasted.svg" alt="Tasted" className="h-32 w-auto max-w-none object-contain" />
        </Link>

        <nav aria-label="Authentication" className="flex items-center gap-4 sm:gap-6">
          <Link
            to={paths.login}
            className="text-m font-semibold text-[#1a1a1a] transition-opacity hover:opacity-70"
          >
            Log in
          </Link>

          <Link
            to={paths.register}
            className="inline-flex items-center justify-center rounded-full bg-[#8bbbc9] px-5 py-2.5 text-m font-semibold text-white transition-colors hover:bg-[#78aab8]"
          >
            Register
          </Link>
        </nav>
      </header>

      {/* Hero Body: Left headline + CTA, Right image 1 */}
      <section className="mx-auto mt-12 grid w-full max-w-[1140px] grid-cols-1 items-center gap-10 tablet:mt-20 tablet:grid-cols-12 tablet:gap-12">
        <div className="flex flex-col items-start gap-6 tablet:col-span-7">
          <h1 className="max-w-[580px] text-heading-xl leading-[1.15] font-semibold tracking-tight text-[#1a1a1a] sm:text-heading-2xl tablet:text-[56px]">
            An app where you can share your passion about restaurants
          </h1>

          <p className="max-w-[480px] text-l leading-relaxed text-[#4d4d4d] sm:text-xl">
            Discover memorable meals, rate your favorite dishes, and share honest dining moments.
          </p>

          <Link
            to={paths.register}
            className="mt-2 inline-flex items-center justify-center rounded-full bg-[#8bbbc9] px-7 py-3.5 text-m font-semibold text-white transition-colors hover:bg-[#78aab8]"
          >
            Get started
          </Link>
        </div>

        <div className="flex justify-center tablet:col-span-5">
          <img
            src="/dinner-table-with-foods-soft-drinks-restaurant.jpg"
            alt="Dinner table with foods and soft drinks at a restaurant"
            className="aspect-[4/3] w-full max-w-[440px] rounded-[24px] object-cover shadow-l2"
          />
        </div>
      </section>
    </div>

    {/* Second Section: Clean centered text + Image 2 */}
    <section className="mx-auto flex w-full max-w-[960px] flex-col items-center px-6 py-20 text-center sm:px-12 tablet:py-28">
      <h2 className="max-w-[680px] text-heading-l leading-tight font-semibold tracking-tight text-[#1a1a1a] sm:text-heading-xl tablet:text-heading-2xl">
        Every table has a story worth tasting.
      </h2>

      <p className="mt-4 max-w-[520px] text-l text-[#666666]">
        From neighborhood pastries to late-night dinners with friends, keep all your favorite spots
        in one place.
      </p>

      <Link
        to={paths.login}
        className="mt-7 inline-flex items-center justify-center rounded-full bg-[#8bbbc9] px-7 py-3 text-m font-semibold text-white transition-colors hover:bg-[#78aab8]"
      >
        Log in
      </Link>

      <div className="mt-12 w-full">
        <img
          src="/top-view-meals-tasty-yummy-different-pastries-dishes-brown-surface.jpg"
          alt="Top view of meals and pastries on a brown surface"
          className="aspect-[16/9] w-full rounded-[24px] object-cover shadow-l2"
        />
      </div>
    </section>

    <footer className="border-t border-[#e5e5e5] px-6 py-8 sm:px-12 tablet:px-16">
      <div className="mx-auto flex w-full max-w-[1140px] flex-col items-center justify-between gap-4 text-m text-[#666666] sm:flex-row">
        <p>© {new Date().getFullYear()} Tasted</p>

        <nav
          aria-label="Legal"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
        >
          <Link
            to={paths.privacy}
            className="font-medium text-[#4d4d4d] underline decoration-[#8bbbc9] decoration-2 underline-offset-2 transition-colors hover:text-[#1a1a1a]"
          >
            Privacy Policy
          </Link>
          <Link
            to={paths.terms}
            className="font-medium text-[#4d4d4d] underline decoration-[#8bbbc9] decoration-2 underline-offset-2 transition-colors hover:text-[#1a1a1a]"
          >
            Terms of Service
          </Link>
        </nav>
      </div>
    </footer>
  </div>
);
