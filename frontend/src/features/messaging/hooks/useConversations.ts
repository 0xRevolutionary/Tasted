import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { messagingApi } from '@/services/api/messaging';
import type { Conversation } from '@/types/message';
import { useConversationProfiles } from './useConversationProfiles';

export const useConversations = (search: string) => {
  const { user } = useAuth();
  const [browsePages, setBrowsePages] = useState(1);
  const pageLimit = search ? Infinity : browsePages;
  const listKey = ['conversations', user?.id, 'list'] as const;
  const first = useQuery({
    queryKey: [...listKey, 1],
    queryFn: () => messagingApi.listConversations({ page: 1 }),
    enabled: user !== null,
    refetchOnWindowFocus: true,
    refetchInterval: 3_000,
  });

  // If a chat moves into the first page, the older pages start at a new boundary.
  const includeOlder = pageLimit > 1 && Boolean(first.data?.next);
  const older = useInfiniteQuery({
    queryKey: [...listKey, 'older', first.data?.results.at(-1)?.id, first.data?.count],
    initialPageParam: 2,
    queryFn: ({ pageParam }) => messagingApi.listConversations({ page: pageParam }),
    getNextPageParam: (page, _, pageNumber) => page.next ? pageNumber + 1 : undefined,
    enabled: includeOlder,
    refetchOnWindowFocus: true,
  });

  const pages = includeOlder ? older.data?.pages.slice(0, pageLimit - 1) ?? [] : [];
  const hasMore = Boolean((pages.at(-1) ?? first.data)?.next);
  const needsPage = hasMore && pages.length + 1 < pageLimit;
  const byId = new Map<string, Conversation>();
  if (first.data) {
    for (const page of [first.data, ...pages]) {
      for (const item of page.results) {
        if (!byId.has(item.id)) byId.set(item.id, item);
      }
    }
  }
  const conversations = Array.from(byId.values());
  const profiles = useConversationProfiles(search ? conversations : []);
  const loadingNames = profiles.some((profile) => profile.isPending);
  const failedProfiles = profiles.filter((profile) => profile.isError);
  const { fetchNextPage, hasNextPage, isFetching, isError } = older;

  useEffect(() => {
    if (needsPage && hasNextPage && !isFetching && !isError && !loadingNames) {
      void fetchNextPage({ cancelRefetch: false });
    }
  }, [needsPage, pages.length, hasNextPage, isFetching, isError, loadingNames, fetchNextPage]);

  const pageError = includeOlder && older.isError;
  const hasError = first.isError || pageError || failedProfiles.length > 0;
  const retry = () => {
    if (first.isError) void first.refetch();
    if (pageError) {
      if (older.isFetchNextPageError) void fetchNextPage();
      else void older.refetch();
    }
    for (const profile of failedProfiles) void profile.refetch();
  };

  return {
    conversations: search
      ? conversations.filter((_, i) => profiles[i]?.data?.username.toLowerCase().includes(search))
      : conversations,
    emptyInbox: first.data?.count === 0,
    isPending: first.isPending,
    hasError,
    retry,
    loadingMore: needsPage && !pageError,
    loadingNames,
    hasMore,
    loadMore: () => setBrowsePages((count) => count + 1),
  };
};
