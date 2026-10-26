import { authTokenStore } from '@/lib/auth-token';
import { setUnauthorizedHandler } from '@/services/api/client';
import { usersApi } from '@/services/api/users';
import type { User } from '@/types';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export type AuthContextValue = {
  readonly status: AuthStatus;
  readonly user: User | null;
  readonly isAuthenticated: boolean;
  readonly signOut: () => void;
  readonly signIn: (access: string, refresh: string) => void;
};

const unauthenticated: AuthContextValue = {
  status: 'unauthenticated',
  user: null,
  isAuthenticated: false,
  signOut: () => undefined,
  signIn: () => undefined,
};

const AuthContext = createContext<AuthContextValue>(unauthenticated);

export const useAuth = (): AuthContextValue => useContext(AuthContext);

/**
 * Application-level authentication state
 * (docs/engineering/architecture/frontend.md:15.3).
 *
 * The abstraction only, not the flow. A stored credential is treated as a session
 * until the users service rejects it; there is no login form and no refresh logic
 * yet. This is a UX affordance for routing, never an authorization control:
 * authorization is enforced by the service owning each resource
 * (docs/engineering/architecture/nginx-reverse-proxy.md:401-458).
 */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [status, setStatus] = useState<AuthStatus>(() =>
    authTokenStore.getAccess() === null ? 'unauthenticated' : 'loading',
  );
  const [user, setUser] = useState<User | null>(null);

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
          setStatus('authenticated');
        }
      } catch {
        if (active) {
          authTokenStore.clear();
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
      setUser(null);
      setStatus('unauthenticated');
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  const signOut = useCallback(() => {
    authTokenStore.clear();
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  const signIn = useCallback((access: string, refresh: string) => {
    authTokenStore.set(access, refresh);
    setUser(null);
    setStatus('loading');
  }, []);

  const value: AuthContextValue = {
    status,
    user,
    isAuthenticated: status === 'authenticated',
    signOut,
    signIn,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
