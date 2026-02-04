interface ImportMetaEnv {
  readonly VITE_ENVIRONTMENT: string;
  // add more env variables here
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
