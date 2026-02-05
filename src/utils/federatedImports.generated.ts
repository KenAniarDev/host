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
    // @ts-expect-error
    Send: () => import("remote/Send"),
    // @ts-expect-error
    Receive: () => import("remote/Receive"),
  },
  remote1: {
    // @ts-expect-error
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
