import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  isAccessTokenExpiring,
  setAuthTokens,
} from '@/lib/auth-token';
import type { ApiErrorBody, ApiErrorDetail } from '@/types';

const REQUEST_TIMEOUT_MS = 15_000;

/** Endpoints that must never trigger the refresh-and-retry flow. */
const AUTH_ENDPOINTS = ['/api/user/login', '/api/user/register', '/api/user/token_refresh'];

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  /** Set once a request has already been replayed after a token refresh. */
  _retried?: boolean;
};

type RefreshResponse = {
  readonly access?: string;
  readonly refresh?: string;
};

type Session = {
  refreshToken: string | null;
  refresh?: Promise<string | null>;
};

let activeSession: Session = { refreshToken: null };
const requestSessions = new WeakMap<InternalAxiosRequestConfig, Session>();

const currentSession = (): Session => {
  const refreshToken = getRefreshToken();
  if (activeSession.refreshToken !== refreshToken) activeSession = { refreshToken };
  return activeSession;
};

const isAuthEndpoint = (url: string | undefined): boolean =>
  url !== undefined && AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));

const requestNewAccessToken = async (session: Session): Promise<string | null> => {
  let data: RefreshResponse;
  try {
    // Use bare axios so the refresh request cannot trigger the interceptor again.
    const response = await axios.post<RefreshResponse>(
      `${env.apiBaseUrl}/api/user/token_refresh`,
      { refresh: session.refreshToken },
      {
        timeout: REQUEST_TIMEOUT_MS,
        withCredentials: true,
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      },
    );
    data = response.data;
  } catch (error) {
    if (session !== currentSession()) return null;
    if (axios.isAxiosError(error)) {
      if ([400, 401, 403].includes(error.response?.status ?? 0)) return null;
      throw toApiError(error);
    }
    throw error;
  }

  // A refresh issued before logout or account switching cannot replace the new cookies.
  if (session !== currentSession()) return null;
  if (typeof data.access !== 'string' || data.access.length === 0) {
    throw new Error('Token refresh did not return an access token');
  }

  setAuthTokens(data.access, data.refresh);
  if (data.refresh !== undefined) session.refreshToken = data.refresh;
  return data.access;
};

/** HTTP and WebSocket handshakes share one refresh for the current login. */
const getUsableAccessToken = (
  session: Session,
  rejectedToken?: string,
): string | null | Promise<string | null> => {
  if (session.refresh) return session.refresh;
  const token = getAccessToken();
  // With no refresh credential, keep using the access token until it actually expires.
  const leeway = session.refreshToken === null ? 0 : undefined;
  if (token && token !== rejectedToken && !isAccessTokenExpiring(leeway)) return token;
  if (!session.refreshToken) return null;
  session.refresh = requestNewAccessToken(session).finally(() => {
    delete session.refresh;
  });
  return session.refresh;
};

export const getChatAccessToken = (rejectedToken?: string) =>
  getUsableAccessToken(currentSession(), rejectedToken);

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;
  readonly isNetworkError: boolean;

  constructor(init: {
    message: string;
    status: number;
    code: string;
    details?: unknown;
    isNetworkError?: boolean;
  }) {
    super(init.message);
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
    this.details = init.details;
    this.isNetworkError = init.isNetworkError ?? false;
  }
}

type UnauthorizedHandler = () => void;

let onUnauthorized: UnauthorizedHandler | null = null;

export const setUnauthorizedHandler = (handler: UnauthorizedHandler | null): void => {
  onUnauthorized = handler;
};

const isApiErrorBody = (value: unknown): value is ApiErrorBody => {
  if (typeof value !== 'object' || value === null || !('error' in value)) {
    return false;
  }
  const err = (value as { error: unknown }).error;
  return (
    typeof err === 'object' &&
    err !== null &&
    typeof (err as ApiErrorDetail).code === 'string' &&
    typeof (err as ApiErrorDetail).message === 'string'
  );
};

const readErrorDetail = (data: unknown): ApiErrorDetail | null =>
  isApiErrorBody(data) ? (data.error ?? null) : null;

const readLegacyErrorMessage = (data: unknown): string | null => {
  if (typeof data !== 'object' || data === null) {
    return null;
  }
  if ('err' in data && typeof (data as { err: unknown }).err === 'string') {
    return (data as { err: string }).err;
  }
  if ('error' in data && typeof (data as { error: unknown }).error === 'string') {
    return (data as { error: string }).error;
  }
  if ('detail' in data && typeof (data as { detail: unknown }).detail === 'string') {
    return (data as { detail: string }).detail;
  }
  return null;
};

function toApiError(error: AxiosError): ApiError {
  if (!error.response) {
    return new ApiError({
      message:
        error.code === 'ECONNABORTED'
          ? 'The request timed out. Please try again.'
          : 'Could not reach the API.',
      status: 0,
      code: error.code ?? 'NETWORK_ERROR',
      isNetworkError: true,
    });
  }
  const { data, status } = error.response;
  const detail = readErrorDetail(data);
  return new ApiError({
    message: detail?.message ?? readLegacyErrorMessage(data) ?? error.message,
    status,
    code: detail?.code ?? `HTTP_${status}`,
    details: detail?.details ?? data,
  });
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: REQUEST_TIMEOUT_MS,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const session = currentSession();
  requestSessions.set(config, session);
  if (config.headers.Authorization !== undefined) return config;

  let token = getAccessToken();
  if (!isAuthEndpoint(config.url)) {
    try {
      token = (await getUsableAccessToken(session)) ?? token;
    } catch {
      // An existing token might still work during a temporary refresh outage.
    }
    if (session !== currentSession()) throw new axios.CanceledError('Login changed during request');
  }

  if (token !== null) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableRequestConfig | undefined;
    if (error.response?.status !== 401 || !config || isAuthEndpoint(config.url)) {
      throw toApiError(error);
    }
    const session = requestSessions.get(config);
    if (session !== currentSession()) throw toApiError(error);

    if (!config._retried && session.refreshToken) {
      const authorization = config.headers.get('Authorization');
      const rejectedToken =
        typeof authorization === 'string' ? authorization.replace(/^Bearer /i, '') : undefined;
      const access = await getUsableAccessToken(session, rejectedToken);
      if (access && session === currentSession()) {
        config._retried = true;
        config.headers.set('Authorization', `Bearer ${access}`);
        return apiClient(config);
      }
    }
    if (session === currentSession()) {
      clearAuthTokens();
      onUnauthorized?.();
    }
    throw toApiError(error);
  },
);
