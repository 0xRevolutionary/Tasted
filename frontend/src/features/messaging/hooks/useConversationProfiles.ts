import { useQueries } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { userKeys } from '@/features/users/hooks/useUserProfile';
import { usersApi } from '@/services/api/users';
import type { Conversation } from '@/types/message';

export const useConversationProfiles = (
  conversations: readonly Conversation[],
) => {
  const { user } = useAuth();

  return useQueries({
    queries: conversations.map((conversation) => {
      const recipientId =
        conversation.user1_id === user?.id
          ? conversation.user2_id
          : conversation.user1_id;

      return {
        queryKey: userKeys.detail(recipientId),
        queryFn: () => usersApi.getUser(recipientId),
        enabled: user !== null,
      };
    }),
  });
};