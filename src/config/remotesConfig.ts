// config/remotesConfig.ts
import devConfig from "./remotes.development.json";
import uatConfig from "./remotes.uat.json";
import prodConfig from "./remotes.production.json";
import type { RemotesConfig, ServiceConfig } from "../types/remotes";

const configs: Record<string, RemotesConfig> = {
  development: devConfig,
  uat: uatConfig,
  production: prodConfig,
};

const mode = import.meta.env.VITE_ENVIRONMENT || "development";
const config: RemotesConfig = configs[mode];

export const getServices = (): ServiceConfig[] => {
  return config.services;
};

export const getServiceById = (id: string): ServiceConfig | undefined => {
  return config.services.find((service) => service.id === id);
};

export const getRemotes = () => {
  return config.remotes;
};

export const getConfig = (): RemotesConfig => {
  return config;
};

export default config;
