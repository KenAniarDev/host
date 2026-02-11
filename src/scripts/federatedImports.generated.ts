// Auto-generated file - DO NOT EDIT
// Generated from remotes config API on 2026-02-11T08:24:07.659Z

export type FederatedModule = () => Promise<any>;

interface FederatedModules {
  [app: string]: {
    [module: string]: FederatedModule;
  };
}

export const federatedModules: FederatedModules = {
  "remote": {
    Send: () => import("remote/Send"),
    Receive: () => import("remote/Receive"),
  },
  "remote1": {
    NewPawn: () => import("remote1/NewPawn"),
  },
  "remote-2": {
    Insurance: () => import("remote-2/Insurance"),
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
