// Auto-generated file - DO NOT EDIT
// Generated from remotes config files

export type FederatedModule = () => Promise<any>;

interface FederatedModules {
  [app: string]: {
    [module: string]: FederatedModule;
  };
}

export const federatedModules: FederatedModules = {
  remote: {
    Send: () => import("remote/Send"),
    Receive: () => import("remote/Receive"),
  },
  remote1: {
    NewPawn: () => import("remote1/NewPawn"),
  },
};

export const getFederatedLoader = (
  app: string,
  module: string,
): (() => FederatedModule) => {
  const loader = federatedModules[app]?.[module];

  if (!loader) {
    throw new Error(`Federated module ${app}/${module} not found`);
  }

  return loader;
};
