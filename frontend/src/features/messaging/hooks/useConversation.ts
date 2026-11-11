import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { messagingApi } from '@/services/api/messaging';
import type { ConversationId } from '@/types/message';

export const useConversation = (conversationId: ConversationId) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['conversations', user?.id, 'detail', conversationId],
    queryFn: () => messagingApi.getConversation(conversationId),
    enabled: user !== null,
  });
};
