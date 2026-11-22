import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { env } from '@/config/env';
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  isAccessTokenExpiring,
  setAuthTokens,
} from '@/lib/auth-token';
import type { ApiEnvelope, ApiErrorBody, ApiErrorDetail } from '@/types';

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

/**
 * In-flight refresh promise shared by every request that receives a 401 while a
 * refresh is running, so a burst of expired-token requests performs one refresh.
 */
let refreshPromise: Promise<string> | null = null;

const isAuthEndpoint = (url: string | undefined): boolean =>
  url !== undefined && AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));

const requestNewAccessToken = async (): Promise<string> => {
  const refreshToken = getRefreshToken();
  if (refreshToken === null) {
    throw new Error('No refresh token available');
  }

  // Use a bare axios call: the interceptor must not recurse into itself when
  // the refresh token is itself rejected with a 401.
  const { data } = await axios.post<RefreshResponse>(
    `${env.apiBaseUrl}/api/user/token_refresh`,
    { refresh: refreshToken },
    {
      timeout: REQUEST_TIMEOUT_MS,
      withCredentials: true,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    },
  );

  if (typeof data.access !== 'string' || data.access.length === 0) {
    throw new Error('Token refresh did not return an access token');
  }

  setAuthTokens(data.access, data.refresh);
  return data.access;
};

/** Refreshes the access token, deduplicating concurrent refresh attempts. */
const refreshAccessToken = (): Promise<string> => {
  if (refreshPromise === null) {
    refreshPromise = requestNewAccessToken().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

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
  const token = getAccessToken();

  // Refresh before sending a request whose access token is already expired or
  // about to expire. This avoids a guaranteed 401 (and its console noise) and
  // keeps the retry-on-401 path below as a fallback for clock skew and races.
  const shouldRefresh =
    token !== null &&
    config.headers.Authorization === undefined &&
    !isAuthEndpoint(config.url) &&
    getRefreshToken() !== null &&
    isAccessTokenExpiring();

  if (shouldRefresh) {
    try {
      const access = await refreshAccessToken();
      config.headers.set('Authorization', `Bearer ${access}`);
      return config;
    } catch {
      // Fall through with the current token; the response interceptor decides
      // whether the session can still be recovered.
    }
  }

  if (token !== null && config.headers.Authorization === undefined) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status ?? 0;
    const config = error.config as RetryableRequestConfig | undefined;

    if (status === 401 && !isAuthEndpoint(config?.url)) {
      const canRefresh =
        config !== undefined && config._retried !== true && getRefreshToken() !== null;

      if (canRefresh) {
        try {
          const access = await refreshAccessToken();
          config._retried = true;
          config.headers.set('Authorization', `Bearer ${access}`);
          return apiClient(config);
        } catch {
          // The refresh token is expired or rejected: the session is over.
          clearAuthTokens();
        }
      }

      onUnauthorized?.();
    }

    if (!error.response) {
      return Promise.reject(
        new ApiError({
          message:
            error.code === 'ECONNABORTED'
              ? 'The request timed out. Please try again.'
              : 'Could not reach the API.',
          status: 0,
          code: error.code ?? 'NETWORK_ERROR',
          isNetworkError: true,
        }),
      );
    }

    const detail = readErrorDetail(error.response.data);
    const legacyMessage = readLegacyErrorMessage(error.response.data);

    return Promise.reject(
      new ApiError({
        message: detail?.message ?? legacyMessage ?? error.message,
        status,
        code: detail?.code ?? `HTTP_${status}`,
        details: detail?.details ?? error.response.data,
      }),
    );
  },
);

export const requestData = async <T>(
  request: Promise<AxiosResponse<ApiEnvelope<T>>>,
): Promise<T> => {
  const response = await request;
  return response.data.data;
};
