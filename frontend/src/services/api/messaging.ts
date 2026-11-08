/**
 * Messaging endpoints, owned by the Social service.
 *
 * PLACEHOLDER: see docs/engineering/architecture/communication.md:513-531.
 */

import type { ConversationId, Message, PageQuery } from '@/types';
import { apiClient } from './client';
import type { Conversation } from '@/types/message';

type ConversationPage = {
  readonly count: number;
  readonly next: string | null;
  readonly previous: string | null;
  readonly results: readonly Conversation[];
};
export type MessagePage = {
  readonly count: number;
  readonly next: string | null;
  readonly previous: string | null;
  readonly results: readonly Message[];
};

export const messagingApi = {
  async listConversations(query?: PageQuery) {
    const response = await apiClient.get<ConversationPage>('/api/social/conversations/', {
      params: query,
    });
    return response.data;
  },

  async createConversation(otherUserId: string) {
    const response = await apiClient.post<Conversation>('/api/social/conversations/', {
      other_user_id: otherUserId.trim(),
    });
    return response.data;
  },

  async getConversation(conversationId: ConversationId) {
    const response = await apiClient.get<Conversation>(
      `/api/social/conversations/${conversationId}/`,
    );
    return response.data;
  },

  async getMessages(conversationId: ConversationId, query?: PageQuery) {
    const response = await apiClient.get<MessagePage>('/api/social/messages/', {
      params: { ...query, conversation: conversationId },
    });
    return response.data;
  },

  async sendMessage(conversationId: ConversationId, text: string) {
    const response = await apiClient.post<Message>('/api/social/messages/', {
      conversation: conversationId,
      text,
    });
    return response.data;
  },
};
