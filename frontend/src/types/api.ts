/**
 * Transport envelope types.
 *
 * PLACEHOLDER: these mirror the envelopes documented in
 * docs/engineering/architecture/communication.md:234-279. The running services do
 * not implement them yet (they return bare payloads and a `{ "err": "..." }`
 * body), so these types describe the agreed contract rather than current
 * behaviour. Reconcile when the API boundary is implemented.
 */

export type PaginationMeta = {
  readonly page?: number;
  readonly limit?: number;
  readonly total?: number;
};

/** Pagination parameters accepted by collection endpoints. */
export type PageQuery = {
  readonly page?: number;
  readonly limit?: number;
};

export type ApiEnvelope<TData> = {
  readonly data: TData;
  readonly meta?: PaginationMeta;
};

export type ApiErrorDetail = {
  readonly code?: string;
  readonly message?: string;
  readonly details?: unknown;
};

export type ApiErrorBody = {
  readonly error?: ApiErrorDetail;
};
