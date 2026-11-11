import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { messagingApi } from '@/services/api/messaging';
import { usersApi } from '@/services/api/users';

export const useCreateConversation = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (recipientUsername: string) => {
      const username = recipientUsername.trim().toLowerCase();

      if (!username)
        throw new Error('Enter a username.');
      const recipientId = await usersApi.getIdByUsername(username);
      return messagingApi.createConversation(recipientId);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ['conversations', user?.id],
      }),
  });
};