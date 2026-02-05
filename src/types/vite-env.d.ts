interface ImportMetaEnv {
  readonly VITE_ENVIRONMENT: string;
  // add more env variables here
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
