import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { messagingApi } from '@/services/api/messaging';
import type { ConversationId } from '@/types/message';
import { cacheReceivedMessage, messageKeys } from '../utils/message-cache';

export const useSendMessage = (conversationId: ConversationId) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (text: string) => messagingApi.sendMessage(conversationId, text),
    // Never retry a POST automatically: it could create the message twice.
    retry: false,
    onSuccess: async (message) => {
      await cacheReceivedMessage(
        queryClient,
        messageKeys.history(user?.id, conversationId),
        message,
      );
      void queryClient.invalidateQueries({ queryKey: ['conversations', user?.id] });
    },
  });
};
