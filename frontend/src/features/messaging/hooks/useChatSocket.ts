import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { env } from '@/config/env';
import { getChatAccessToken } from '@/services/api/client';
import { subscribeToChat } from '@/services/realtime/chat';
import type { ConversationId } from '@/types/message';
import { cacheReceivedMessage, messageKeys } from '../utils/message-cache';

export const useChatSocket = (conversationId: ConversationId) => {
  const { user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!userId) return;
    const queryKey = messageKeys.history(userId, conversationId);
    const subscription = subscribeToChat({
      conversationId,
      baseUrl: new URL(env.apiBaseUrl || '/', window.location.origin).toString(),
      getToken: getChatAccessToken,
      onAvailabilityChange: setIsLive,
      onOpen: () => {
        // Also runs after reconnecting, so messages sent during a gap are fetched.
        void queryClient.invalidateQueries({ queryKey, exact: true });
      },
      onMessage: (message) => {
        void cacheReceivedMessage(queryClient, queryKey, message);
        void queryClient.invalidateQueries({ queryKey: ['conversations', userId] });
      },
    });
    const reconnect = () => {
      void subscription.reconnect();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) reconnect();
    };
    window.addEventListener('online', reconnect);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('online', reconnect);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      subscription.close();
    };
  }, [conversationId, userId, queryClient]);

  return isLive;
};
