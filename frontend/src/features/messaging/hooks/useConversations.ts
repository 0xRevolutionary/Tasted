import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { messagingApi } from '@/services/api/messaging';

export const useConversations = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['conversations', user?.id],
    queryFn: () => messagingApi.listConversations(),
    enabled: user !== null,
    refetchOnWindowFocus: true,
    refetchInterval: 3_000,
  });
};
