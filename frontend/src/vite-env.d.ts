/// <reference types="vite/client" />
/// <reference types="vitest/globals" />

interface ImportMetaEnv {
  readonly REACT_APP_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
