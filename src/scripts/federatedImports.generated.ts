// Auto-generated file - DO NOT EDIT
// Generated from remotes config API on 2026-02-18T05:18:52.019Z

export type FederatedModule = () => Promise<any>;

interface FederatedModules {
  [id: string]: FederatedModule;
}

export const federatedModules: FederatedModules = {
  send: () => import("remote/Send"),
  receive: () => import("remote/Receive"),
  "new-pawn": () => import("remote1/NewPawn"),
};

export const getFederatedLoader = (id: string): (() => FederatedModule) => {
  const loader = federatedModules[id];

  if (!loader) {
    throw new Error(`Federated module ${id} not found`);
  }

  return loader;
};
