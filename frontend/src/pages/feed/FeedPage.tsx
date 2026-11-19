import { useInfiniteQuery } from '@tanstack/react-query';
import { postsApi } from '@/services/api/posts';
import { feedKeys, FeedPostItem } from '@/features/posts';
import { useRef, useEffect } from 'react';
import { EmptyState, ErrorMessage } from '@/components/feedback';
import { Utensils } from 'lucide-react';
import { FeedPostSkeleton } from '@/features/posts';

export const FeedPage = () => {
  const {
    data,
    isPending,
    isError,
    isFetchNextPageError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: feedKeys.all,
    queryFn: ({ pageParam }) => {
      return postsApi.getPostsPage({ page: pageParam });
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => (lastPage.next ? pages.length + 1 : undefined),
  });

  const loadMoreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = loadMoreRef.current;
    if (!element) return;
    // IntersectionObserver to detect when the user has scrolled to the bottom of the list
    const observer = new IntersectionObserver((entries) => {
      if (
        entries[0]?.isIntersecting &&
        hasNextPage &&
        !isFetchingNextPage &&
        !isFetchNextPageError
      ) {
        fetchNextPage();
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  if (isPending) {
    return (
      <div className="flex flex-col items-center gap-6" aria-busy="true">
        {Array.from({ length: 2 }).map((_, index) => (
          <FeedPostSkeleton key={index} />
        ))}
      </div>
    );
  }
  if (isError && !data) {
    return (
      <div className="mx-auto w-full max-w-[470px]">
        <ErrorMessage message="We couldn't load the feed." onRetry={() => void refetch()} />
      </div>
    );
  }

  const posts = data?.pages.flatMap((page) => page.results) ?? [];
  if (posts.length === 0) {
    return (
      <EmptyState
        icon={Utensils}
        title="No posts yet"
        description="When people share their dishes, they'll show up here."
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {posts.map((post) => (
        <FeedPostItem key={post.id} post={post} />
      ))}
      <div ref={loadMoreRef} />
      {isFetchNextPageError && (
        <ErrorMessage
          className="w-full max-w-[470px]"
          message="Couldn't load more posts."
          onRetry={() => void fetchNextPage()}
        />
      )}
      {isFetchingNextPage && <FeedPostSkeleton />}
      {!hasNextPage && <p>You're all caught up, back tomorrow</p>}
    </div>
  );
};
