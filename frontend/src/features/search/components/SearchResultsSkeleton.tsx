import { Card, Skeleton, SkeletonText } from '@/components/ui';
import type { SearchEntityType, SearchType } from '@/types';

const SKELETON_ROWS = [0, 1, 2] as const;
const ALL_SECTIONS = ['Users', 'Posts', 'Menu items'] as const;
const SINGLE_SECTION_LABELS: Record<SearchEntityType, string> = {
  users: 'Users',
  posts: 'Posts',
  menu_items: 'Menu items',
};

const SkeletonResultCard = () => (
  <Card>
    <div className="flex items-center gap-3 p-4">
      <Skeleton className="size-16 shrink-0" rounded="s" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-2/5" rounded="pill" />
        <SkeletonText lines={2} />
      </div>
    </div>
  </Card>
);

export type SearchResultsSkeletonProps = {
  readonly type?: SearchType;
};

/** Loading placeholder that mirrors the visible result sections. */
export const SearchResultsSkeleton = ({ type = 'all' }: SearchResultsSkeletonProps) => {
  const sections = type === 'all' ? ALL_SECTIONS : [SINGLE_SECTION_LABELS[type]];

  return (
    <div className="flex flex-col gap-8" aria-busy="true" aria-label="Loading search results">
      {sections.map((section) => (
        <section key={section} className="flex flex-col gap-3">
          <Skeleton className="h-5 w-24" rounded="pill" />
          <div className="flex flex-col gap-3">
            {SKELETON_ROWS.map((row) => (
              <SkeletonResultCard key={row} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
