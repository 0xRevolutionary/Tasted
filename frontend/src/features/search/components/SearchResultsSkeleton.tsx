import { Card, Skeleton, SkeletonText } from '@/components/ui';

const SKELETON_ROWS = [0, 1, 2] as const;
const SKELETON_SECTIONS = ['Users', 'Posts', 'Menu items'] as const;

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

/** Loading placeholder that mirrors the three result sections. */
export const SearchResultsSkeleton = () => (
  <div className="flex flex-col gap-8" aria-busy="true" aria-label="Loading search results">
    {SKELETON_SECTIONS.map((section) => (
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
