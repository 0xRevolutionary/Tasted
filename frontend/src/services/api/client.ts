/**
 * Shared Axios client.
 *
 * Responsibilities: base URL, common headers, credential attachment, and
 * normalizing every failure into `ApiError` so feature code never has to
 * interpret transport details.
 *
 * Components must not use this module directly. The flow is:
 *
 *   Component -> feature hook -> services/api/<domain> -> this client -> backend
 */

import { env } from '@/config/env';
import { getAccessToken } from '@/lib/auth-token';
import type { ApiEnvelope, ApiErrorBody, ApiErrorDetail } from '@/types';
import axios, { AxiosError, type AxiosInstance, type AxiosResponse } from 'axios';

type UnauthorizedHandler = () => void;

type ApiErrorInit = {
  readonly message: string;
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;

  constructor({ message, status, code, details }: ApiErrorInit) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  /** True when the request never reached the API (offline, DNS, CORS, timeout). */
  get isNetworkError(): boolean {
    return this.status === 0;
  }
}

let unauthorizedHandler: UnauthorizedHandler | null = null;

/**
 * Lets the application react to an expired or rejected session without this
 * module importing application state.
 */
export const setUnauthorizedHandler = (handler: UnauthorizedHandler | null): void => {
  unauthorizedHandler = handler;
};

export const apiClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  // The current transport is a bearer token, not a cookie. Flip this when the
  // platform moves to httpOnly session cookies.
  withCredentials: false,
  headers: {
    Accept: 'application/json',
  },
});

/** Unwraps the documented `{ data, meta }` response envelope. */
export const requestData = async <T>(
  request: Promise<AxiosResponse<ApiEnvelope<T>>>,
): Promise<T> => {
  const response = await request;
  return response.data.data;
};

apiClient.interceptors.request.use((config) => {
  const accessToken = getAccessToken();
  if (accessToken !== null) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return config;
});

const readErrorDetail = (body: unknown): ApiErrorDetail | null => {
  if (typeof body !== 'object' || body === null) {
    return null;
  }

  const error = (body as ApiErrorBody).error;
  return typeof error === 'object' && error !== null ? error : null;
};

/**
 * PLACEHOLDER: the running services return `{"err": "message"}` rather than the
 * documented `{"error": {"code", "message"}}`
 * (docs/engineering/architecture/communication.md:264-279). Both are read here so
 * features get a usable message either way; the fallback goes away once the
 * envelope is implemented.
 */
const readLegacyErrorMessage = (body: unknown): string | null => {
  if (typeof body !== 'object' || body === null) {
    return null;
  }

  const err = (body as { err?: unknown }).err;
  return typeof err === 'string' ? err : null;
};

const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isCancel(error) || (error instanceof AxiosError && error.code === 'ERR_CANCELED')) {
    return new ApiError({
      message: 'Request cancelled.',
      status: 0,
      code: 'REQUEST_CANCELLED',
    });
  }

  if (!(error instanceof AxiosError)) {
    return new ApiError({
      message: error instanceof Error ? error.message : 'Unexpected error.',
      status: 0,
      code: 'UNKNOWN_ERROR',
    });
  }

  const status = error.response?.status ?? 0;
  const body: unknown = error.response?.data;
  const detail = readErrorDetail(body);

  if (status === 0) {
    return new ApiError({
      message: 'Could not reach the API.',
      status: 0,
      code: error.code ?? 'NETWORK_ERROR',
      details: body,
    });
  }

  return new ApiError({
    message: detail?.message ?? readLegacyErrorMessage(body) ?? error.message,
    status,
    code: detail?.code ?? `HTTP_${status}`,
    details: body,
  });
};

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = toApiError(error);

    if (apiError.isUnauthorized) {
      unauthorizedHandler?.();
    }

    return Promise.reject(apiError);
  },
);
