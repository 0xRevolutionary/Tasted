import { SEARCH_TYPE_OPTIONS } from '@/features/search/constants';
import { cn } from '@/lib/cn';
import type { SearchType } from '@/types';

export type SearchTypeFilterProps = {
  readonly value: SearchType;
  readonly onChange: (type: SearchType) => void;
};

/** Content-type filter for the search results. */
export const SearchTypeFilter = ({ value, onChange }: SearchTypeFilterProps) => (
  <div
    role="group"
    aria-label="Filter search results by content type"
    className="flex flex-wrap gap-2"
  >
    {SEARCH_TYPE_OPTIONS.map((option) => {
      const isActive = option.value === value;

      return (
        <button
          key={option.value}
          type="button"
          aria-pressed={isActive}
          onClick={() => {
            onChange(option.value);
          }}
          className={cn(
            'min-h-11 rounded-pill border px-4 text-m font-semibold transition-colors',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
            isActive
              ? 'border-transparent bg-bg-brand text-content-primary-inverse'
              : 'border-border-primary bg-white text-content-secondary hover:bg-bg-hover',
          )}
        >
          {option.label}
        </button>
      );
    })}
  </div>
);
