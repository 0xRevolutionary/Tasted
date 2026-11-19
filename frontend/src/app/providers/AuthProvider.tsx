import { authTokenStore } from '@/lib/auth-token';
import { setUnauthorizedHandler } from '@/services/api/client';
import { usersApi } from '@/services/api/users';
import type { User, UserProfileUpdate } from '@/types';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useHeartbeat } from '@/features/users/hooks/useHeartbeat';


export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export type AuthContextValue = {
  readonly status: AuthStatus;
  readonly user: User | null;
  readonly customAvatarUrl: string | null;
  readonly isAuthenticated: boolean;
  readonly signOut: () => void;
  readonly signIn: (access: string, refresh: string) => void;
  readonly updateAvatar: (avatarUrl: string) => void;
  readonly updateUser: (updates: UserProfileUpdate) => void;
};

const unauthenticated: AuthContextValue = {
  status: 'unauthenticated',
  user: null,
  customAvatarUrl: null,
  isAuthenticated: false,
  signOut: () => undefined,
  signIn: () => undefined,
  updateAvatar: () => undefined,
  updateUser: () => undefined,
};

const AuthContext = createContext<AuthContextValue>(unauthenticated);

export const useAuth = (): AuthContextValue => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();

  const [status, setStatus] = useState<AuthStatus>(() =>
    authTokenStore.getAccess() === null && authTokenStore.getRefresh() === null
      ? 'unauthenticated'
      : 'loading',
  );
  const [user, setUser] = useState<User | null>(null);
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string | null>(null);

  useHeartbeat(user?.id);

  useEffect(() => {
    if (status !== 'loading') {
      return;
    }

    let active = true;

    void (async () => {
      try {
        const currentUser = await usersApi.getMe();
        if (active) {
          setUser(currentUser);
          setCustomAvatarUrl(currentUser.avatarUrl || null);
          setStatus('authenticated');
        }
      } catch {
        if (active) {
          authTokenStore.clear();
          queryClient.clear();
          setCustomAvatarUrl(null);
          setUser(null);
          setStatus('unauthenticated');
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [status, queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      authTokenStore.clear();
      queryClient.clear();
      setCustomAvatarUrl(null);
      setUser(null);
      setStatus('unauthenticated');
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [queryClient]);

  const signOut = useCallback(() => {
    authTokenStore.clear();
    queryClient.clear();
    setCustomAvatarUrl(null);
    setUser(null);
    setStatus('unauthenticated');
  }, [queryClient]);

  const signIn = useCallback(
    (access: string, refresh: string) => {
      authTokenStore.set(access, refresh);
      queryClient.clear();
      setCustomAvatarUrl(null);
      setUser(null);
      setStatus('loading');
    },
    [queryClient],
  );

  const updateAvatar = useCallback((avatarUrl: string) => {
    setCustomAvatarUrl(avatarUrl);
    setUser((prev) => (prev !== null ? { ...prev, avatarUrl } : null));
  }, []);

  const updateUser = useCallback((updates: UserProfileUpdate) => {
    setUser((prev) => (prev !== null ? { ...prev, ...updates } : null));
  }, []);

  const value: AuthContextValue = {
    status,
    user,
    customAvatarUrl,
    isAuthenticated: status === 'authenticated',
    signOut,
    signIn,
    updateAvatar,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
