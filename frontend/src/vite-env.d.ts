/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_DELIVERY_FEE?: string;
  readonly VITE_FREE_DELIVERY_THRESHOLD?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
