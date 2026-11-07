import { useInfiniteQuery } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { messagingApi } from '@/services/api/messaging';
import type { ConversationId } from '@/types/message';

export const useMessages = (conversationId: ConversationId) => {
  const { user } = useAuth();

  return useInfiniteQuery({
    queryKey: ['messages', user?.id, conversationId, 'history'],
    queryFn: ({ pageParam }) => messagingApi.getMessages(conversationId, { page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => (lastPage.next ? pages.length + 1 : undefined),
    enabled: user !== null,
  });
};
