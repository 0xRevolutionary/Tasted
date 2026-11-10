import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { messagingApi } from '@/services/api/messaging';

export const useCreateConversation = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (recipientId: string) =>
      messagingApi.createConversation(recipientId),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ['conversations', user?.id],
      }),
  });
};