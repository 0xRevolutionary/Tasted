import { Icon } from '@/components/ui';
import { Search, X } from 'lucide-react';

export type SearchBarProps = {
  readonly value: string;
  readonly onChange: (value: string) => void;
};

/**
 * Single search input for the search page. Debouncing and URL state live in the
 * page/hook layer, so this component stays presentational.
 */
export const SearchBar = ({ value, onChange }: SearchBarProps) => (
  <form
    role="search"
    onSubmit={(event) => {
      event.preventDefault();
    }}
    className="relative w-full"
  >
    <Icon
      icon={Search}
      className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-content-tertiary"
    />

    <input
      type="search"
      value={value}
      onChange={(event) => {
        onChange(event.target.value);
      }}
      placeholder="Search users, posts, and menu items"
      aria-label="Search users, posts, and menu items"
      autoComplete="off"
      className="min-h-12 w-full rounded-pill border border-border-primary bg-white py-2 pr-12 pl-12 text-l text-content-primary placeholder:text-content-disabled hover:border-border-secondary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-border-focus"
    />

    {value.length > 0 ? (
      <button
        type="button"
        onClick={() => {
          onChange('');
        }}
        aria-label="Clear search"
        className="absolute top-1/2 right-2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-circle text-content-tertiary transition-colors hover:bg-bg-hover hover:text-content-primary"
      >
        <Icon icon={X} size="sm" />
      </button>
    ) : null}
  </form>
);
