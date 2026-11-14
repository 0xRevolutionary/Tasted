import { Skeleton, SkeletonText } from '@/components/ui';

export const FeedPostSkeleton = () => (
  <div className="w-full max-w-[470px] overflow-hidden rounded-2xl border border-[#dbdbdb] bg-white">
    <div className="flex items-center gap-3 px-4 py-3">
      <Skeleton className="h-10 w-10 shrink-0" rounded="circle" />
      <Skeleton className="h-4 w-28" rounded="pill" />
    </div>

    <Skeleton className=" aspect-square w-full h-[470px] w-full" />
    <div className="flex items-center justify-between px-4 py-3">
      <Skeleton className="h-5 w-12 shrink-0" rounded="circle" />
      <Skeleton className="h-5 w-12 shrink-0" rounded="circle" />
      <Skeleton className="h-5 w-12 shrink-0" rounded="circle" />
    </div>
    <div className="px-4 pb-4">
      <SkeletonText lines={2} />
    </div>
  </div>
);