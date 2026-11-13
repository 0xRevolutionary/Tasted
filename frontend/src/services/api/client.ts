import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { env } from '@/config/env';
import { getAccessToken } from '@/lib/auth-token';
import type { ApiEnvelope, ApiErrorBody, ApiErrorDetail } from '@/types';

const REQUEST_TIMEOUT_MS = 15_000;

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

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token !== null && config.headers.Authorization === undefined) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status ?? 0;

    if (status === 401) {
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
