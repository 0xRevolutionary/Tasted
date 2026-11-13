import type { ReactNode } from 'react';
import { useId } from 'react';

export type SearchSectionProps = {
  readonly title: string;
  readonly total?: number;
  readonly action?: ReactNode;
  readonly children: ReactNode;
};

/** A titled group of search result cards. */
export const SearchSection = ({ title, total, action, children }: SearchSectionProps) => {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id={headingId} className="text-heading-s text-content-primary">
          {title}
        </h2>

        <div className="flex items-center gap-3">
          {total !== undefined ? (
            <span className="text-m text-content-tertiary">
              {total === 1 ? '1 result' : `${new Intl.NumberFormat().format(total)} results`}
            </span>
          ) : null}
          {action}
        </div>
      </div>

      <ul className="flex flex-col gap-3">{children}</ul>
    </section>
  );
};
