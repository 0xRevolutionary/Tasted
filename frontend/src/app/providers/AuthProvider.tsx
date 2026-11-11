import { authTokenStore } from '@/lib/auth-token';
import { setUnauthorizedHandler } from '@/services/api/client';
import { usersApi } from '@/services/api/users';
import type { User, UserProfileUpdate } from '@/types';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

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

const AVATAR_STORAGE_KEY = 'tasted.user-avatar';

const readStoredAvatar = (): string | null => {
  try {
    return localStorage.getItem(AVATAR_STORAGE_KEY);
  } catch {
    return null;
  }
};

const writeStoredAvatar = (avatarUrl: string | null): void => {
  try {
    if (avatarUrl === null) {
      localStorage.removeItem(AVATAR_STORAGE_KEY);
    } else {
      localStorage.setItem(AVATAR_STORAGE_KEY, avatarUrl);
    }
  } catch {
    // Ignore storage quota or private mode errors
  }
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

/**
 * Application-level authentication state
 * (docs/engineering/architecture/frontend.md:15.3).
 */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [status, setStatus] = useState<AuthStatus>(() =>
    authTokenStore.getAccess() === null ? 'unauthenticated' : 'loading',
  );
  const [user, setUser] = useState<User | null>(null);
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string | null>(() => readStoredAvatar());

  useEffect(() => {
    if (status !== 'loading') {
      return;
    }

    let active = true;

    void (async () => {
      try {
        const currentUser = await usersApi.getMe();
        if (active) {
          const storedAvatar = readStoredAvatar();
          setUser(storedAvatar ? { ...currentUser, avatarUrl: storedAvatar } : currentUser);
          setStatus('authenticated');
        }
      } catch {
        if (active) {
          authTokenStore.clear();
          writeStoredAvatar(null);
          setCustomAvatarUrl(null);
          setUser(null);
          setStatus('unauthenticated');
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [status]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      authTokenStore.clear();
      writeStoredAvatar(null);
      setCustomAvatarUrl(null);
      setUser(null);
      setStatus('unauthenticated');
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  const signOut = useCallback(() => {
    authTokenStore.clear();
    writeStoredAvatar(null);
    setCustomAvatarUrl(null);
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  const signIn = useCallback((access: string, refresh: string) => {
    authTokenStore.set(access, refresh);
    writeStoredAvatar(null);
    setCustomAvatarUrl(null);
    setUser(null);
    setStatus('loading');
  }, []);

  const updateAvatar = useCallback((avatarUrl: string) => {
    writeStoredAvatar(avatarUrl);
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
