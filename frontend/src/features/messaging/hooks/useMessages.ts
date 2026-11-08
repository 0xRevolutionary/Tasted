import { useInfiniteQuery } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { messagingApi } from '@/services/api/messaging';
import type { ConversationId } from '@/types/message';
import { messageKeys } from '../utils/message-cache';

export const useMessages = (conversationId: ConversationId, isLive = false) => {
  const { user } = useAuth();

  return useInfiniteQuery({
    queryKey: messageKeys.history(user?.id, conversationId),
    queryFn: ({ pageParam }) => messagingApi.getMessages(conversationId, { page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => (lastPage.next ? pages.length + 1 : undefined),
    enabled: user !== null,
    // Keep receiving messages if the WebSocket is temporarily unavailable.
    refetchInterval: isLive ? false : 5_000,
    refetchOnReconnect: 'always',
    refetchOnWindowFocus: true,
  });
};
