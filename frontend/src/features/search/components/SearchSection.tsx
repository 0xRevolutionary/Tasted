import type { ReactNode } from 'react';
import { useId } from 'react';

export type SearchSectionProps = {
  readonly title: string;
  readonly rendered?: number;
  readonly total?: number;
  readonly action?: ReactNode;
  readonly children: ReactNode;
};

/** A titled group of search result cards. */
export const SearchSection = ({ title, rendered, total, action, children }: SearchSectionProps) => {
  const headingId = useId();
  const renderedCount = rendered ?? total;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={headingId} className="text-heading-s text-content-primary">
          {title}
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          {total !== undefined ? (
            <span className="text-m text-content-tertiary">
              Showing {new Intl.NumberFormat().format(renderedCount ?? total)} of{' '}
              {new Intl.NumberFormat().format(total)} {total === 1 ? 'result' : 'results'}
            </span>
          ) : null}
          {action}
        </div>
      </div>

      <ul className="flex flex-col gap-3">{children}</ul>
    </section>
  );
};
