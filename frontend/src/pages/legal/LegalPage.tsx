import type { ReactNode } from 'react';

export const legalTextLinkClass =
  'font-medium text-[#1a1a1a] underline decoration-[#8bbbc9] decoration-2 underline-offset-2 transition-colors hover:decoration-[#78aab8]';

export type LegalPageProps = {
  readonly title: string;
  readonly updated: string;
  readonly children: ReactNode;
};

/** Shared reading column for the legal pages, sized for comfortable line length. */
export const LegalPage = ({ title, updated, children }: LegalPageProps) => (
  <article className="mx-auto w-full max-w-[48rem] px-4 py-8 sm:px-6 sm:py-12 tablet:px-8 tablet:py-16">
    <header className="border-b border-[#dbdbdb] pb-6">
      <h1 className="text-heading-m leading-tight font-semibold tracking-tight text-[#1a1a1a] sm:text-heading-l tablet:text-heading-xl">
        {title}
      </h1>
      <p className="mt-2 text-[0.75rem] text-[#666666] sm:text-m">Last updated {updated}</p>
    </header>

    <div className="mt-8 space-y-8 text-[15px] leading-7 break-words text-[#262626] sm:mt-10 sm:text-l sm:leading-8">
      {children}
    </div>
  </article>
);

export type LegalSectionProps = {
  readonly title: string;
  readonly children: ReactNode;
};

export const LegalSection = ({ title, children }: LegalSectionProps) => (
  <section>
    <h2 className="text-l font-semibold text-[#1a1a1a] sm:text-xl">{title}</h2>
    <div className="mt-2 space-y-3">{children}</div>
  </section>
);
