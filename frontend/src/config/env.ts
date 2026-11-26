/**
 * Environment configuration.
 *
 * `VITE_*` values are inlined at build time, so this module is the only place
 * the application reads them. Nothing else should touch `import.meta.env`.
 */

type AppEnv = {
  /** Base URL for all API requests. Empty string means "current origin". */
  readonly apiBaseUrl: string;
};

const stripTrailingSlashes = (value: string): string => value.replace(/\/+$/, '');

export const env: AppEnv = {
  apiBaseUrl: stripTrailingSlashes(import.meta.env.VITE_API_BASE_URL?.trim() ?? ''),
};
