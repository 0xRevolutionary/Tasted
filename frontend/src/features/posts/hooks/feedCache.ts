import type {Post, PostId} from '@/types';
import type {InfiniteData} from '@tanstack/react-query';
import type {DrfPaginatedList} from '@/services/api';

export type FeedCache = InfiniteData<DrfPaginatedList<Post>> // type to represent the cached data for the feed (an infinite list of posts)

export const updatePost = (cache: FeedCache, postId: PostId, update: (post: Post) => Post): FeedCache => ({
  ...cache,
  pages: cache.pages.map((page) => ({
    ...page,
    results: page.results.map((post) => (post.id === postId ? update(post) : post)),
  })),
});
