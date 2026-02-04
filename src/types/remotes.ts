export interface RemoteApp {
  url: string;
  name: string;
}

export interface ServiceConfig {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  app: string;
  module: string;
}

export interface RemotesConfig {
  remotes: Record<string, RemoteApp>;
  services: ServiceConfig[];
}
