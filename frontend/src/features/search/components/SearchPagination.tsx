import { Button } from '@/components/ui';

export type SearchPaginationProps = {
  readonly page: number;
  readonly totalPages: number;
  readonly hasNext: boolean;
  readonly hasPrevious: boolean;
  readonly onPageChange: (page: number) => void;
};

/** Previous / next pagination for a single result type. */
export const SearchPagination = ({
  page,
  totalPages,
  hasNext,
  hasPrevious,
  onPageChange,
}: SearchPaginationProps) => {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Search result pages"
      className="flex items-center justify-between gap-3 border-t border-border-primary pt-4"
    >
      <Button
        variant="secondary"
        size="sm"
        disabled={!hasPrevious}
        onClick={() => {
          onPageChange(page - 1);
        }}
      >
        Previous
      </Button>

      <span className="text-m text-content-tertiary">
        Page {page} of {totalPages}
      </span>

      <Button
        variant="secondary"
        size="sm"
        disabled={!hasNext}
        onClick={() => {
          onPageChange(page + 1);
        }}
      >
        Next
      </Button>
    </nav>
  );
};
