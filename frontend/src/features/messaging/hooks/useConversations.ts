import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { messagingApi } from '@/services/api/messaging';

export const useConversations = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['conversations', user?.id], // identifies cached data for this query
    queryFn: () => messagingApi.listConversations(),
    enabled: user !== null,
    refetchOnWindowFocus: true,
    refetchInterval: 10_000,
  });
};
