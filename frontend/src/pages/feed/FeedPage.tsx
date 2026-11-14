import {useInfiniteQuery} from '@tanstack/react-query';
import {postsApi} from '@/services/api/posts';
import { FeedPostItem } from '@/features/posts';
import { useRef, useEffect } from 'react';


export const FeedPage = () => {

  const {data, isPending, isError, fetchNextPage, hasNextPage, isFetchingNextPage} = useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: ({pageParam}) => postsApi.getPostsPage({page: pageParam}),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => (lastPage.next ? pages.length + 1 : undefined),
  });
  
  const loadMoreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = loadMoreRef.current;
    if (!element)
      return;
    // IntersectionObserver to detect when the user has scrolled to the bottom of the list
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isPending) return <p className='flex flex-col items-center'>Loading...</p>;
  if (isError) return <p className='flex flex-col items-center'>Error while loading posts data</p>;
  const posts = data.pages.flatMap((page) => page.results);
  if (posts.length === 0) return <p className='flex flex-col items-center'>No posts found</p>;

  return (
    <div className='flex flex-col items-center gap-6'>
      {posts.map((post) => 
          <FeedPostItem key={post.id} post={post} />
      )}
      <div ref={loadMoreRef} />
      {isFetchingNextPage && <p>Loading more...</p>}
      {!hasNextPage && <p>You're all caught up, back tomorrow</p>}
    </div>
  );
}
