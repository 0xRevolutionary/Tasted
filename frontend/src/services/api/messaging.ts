/**
 * Messaging endpoints, owned by the Social service.
 *
 * PLACEHOLDER: see docs/engineering/architecture/communication.md:513-531.
 */

import type { ApiEnvelope, ConversationId, Message, PageQuery } from '@/types';
import { apiClient, requestData } from './client';

export const messagingApi = {
  listConversations(query?: PageQuery) {
    return requestData(
      apiClient.get<ApiEnvelope<readonly ConversationId[]>>('/api/conversations', {
        params: query,
      }),
    );
  },

  getConversation(conversationId: ConversationId) {
    return requestData(apiClient.get<ApiEnvelope<unknown>>(`/api/conversations/${conversationId}`));
  },

  getMessages(conversationId: ConversationId, query?: PageQuery) {
    return requestData(
      apiClient.get<ApiEnvelope<readonly Message[]>>(
        `/api/conversations/${conversationId}/messages`,
        {
          params: query,
        },
      ),
    );
  },
};
