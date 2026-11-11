import type { InfiniteData, QueryClient, QueryKey } from '@tanstack/react-query';
import type { MessagePage } from '@/services/api/messaging';
import type { Message } from '@/types/message';

export type MessageHistory = InfiniteData<MessagePage>;

export const messageKeys = {
  history: (userId: string | undefined, conversationId: string) =>
    ['messages', userId, conversationId, 'history'] as const,
};

// REST responses and WebSocket events can carry the same saved message.
export const mergeMessage = (
  history: MessageHistory | undefined,
  message: Message,
): MessageHistory | undefined => {
  if (!history?.pages.length) return history;
  if (history.pages.some((page) => page.results.some((item) => item.id === message.id))) {
    return history;
  }

  return {
    ...history,
    pages: history.pages.map((page, index) => ({
      ...page,
      count: page.count + 1,
      results: index === 0 ? [message, ...page.results] : page.results,
    })),
  };
};

export const collectMessages = (history: MessageHistory | undefined): Message[] => {
  const unique = new Map<string, Message>();
  for (const page of history?.pages ?? []) {
    for (const message of page.results) unique.set(message.id, message);
  }
  return [...unique.values()].sort((a, b) => Date.parse(a.sent_at) - Date.parse(b.sent_at));
};

export const cacheReceivedMessage = async (
  queryClient: QueryClient,
  queryKey: QueryKey,
  message: Message,
) => {
  // An older in-flight response must not overwrite a message received live.
  await queryClient.cancelQueries({ queryKey, exact: true });
  queryClient.setQueryData<MessageHistory>(queryKey, (history) => mergeMessage(history, message));
  // Reconcile pagination and catch anything missed before the socket opened.
  void queryClient.invalidateQueries({ queryKey, exact: true });
};
