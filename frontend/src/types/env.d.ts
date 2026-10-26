/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL for backend API requests. Empty means "current origin". */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
