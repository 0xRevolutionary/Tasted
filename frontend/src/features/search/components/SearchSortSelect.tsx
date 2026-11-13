import { SEARCH_ORDERING_OPTIONS } from '@/features/search/constants';
import type { SearchEntityType, SearchOrdering } from '@/types';

export type SearchSortSelectProps = {
  readonly type: SearchEntityType;
  readonly value: SearchOrdering;
  readonly onChange: (ordering: SearchOrdering) => void;
};

/** Type-specific ordering control. */
export const SearchSortSelect = ({ type, value, onChange }: SearchSortSelectProps) => (
  <label className="flex items-center gap-2 text-m text-content-secondary">
    <span className="shrink-0">Sort by</span>
    <select
      value={value}
      onChange={(event) => {
        onChange(event.target.value as SearchOrdering);
      }}
      className="min-h-11 rounded-s border border-border-primary bg-white px-3 text-m text-content-primary hover:border-border-secondary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-border-focus"
    >
      {SEARCH_ORDERING_OPTIONS[type].map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);
