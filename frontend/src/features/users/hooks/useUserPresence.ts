import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { usersApi } from '@/services/api/users';

export const useUserPresence = (username?: string) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['presence', user?.id, username],

    queryFn: () => {
      if (!username) {
        throw new Error('A username is required');
      }

      return usersApi.getPresence(username);
    },

    enabled: Boolean(user?.id && username),
    staleTime: 0,
    refetchInterval: 25_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: 'always',
    refetchOnReconnect: 'always',
    retry: false,
  });
};