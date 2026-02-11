// types/remotes.ts
export interface ComponentConfig {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  app: string;
  module: string;
  isEnabled: boolean;
}

export interface RemoteConfig {
  url: string;
  name: string;
  components: ComponentConfig[];
}

export interface RemoteEntry {
  type: string;
  name: string;
  entry: string;
  entryGlobalName: string;
  shareScope: string;
}
