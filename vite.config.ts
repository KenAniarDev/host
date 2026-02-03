import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";
import { dependencies } from "./package.json";

export default defineConfig(() => ({
  build: {
    target: "chrome89",
  },
  plugins: [
    federation({
      name: "host",
      remotes: {
        remote: {
          type: "module",
          name: "remote",
          entry: "http://localhost:4174/remoteEntry.js",
          entryGlobalName: "remote",
          shareScope: "default",
        },
        remote1: {
          type: "module",
          name: "remote1",
          entry: "http://localhost:5001/remoteEntry.js",
          entryGlobalName: "remote1",
          shareScope: "default",
        },
        remote2: {
          type: "module",
          name: "remote2",
          entry: "http://localhost:5002/remoteEntry.js",
          entryGlobalName: "remote2",
          shareScope: "default",
        },
      },
      exposes: {},
      filename: "remoteEntry.js",
      shared: {
        react: {
          requiredVersion: dependencies.react,
          singleton: true,
        },
      },
      dts: false,
    }),
    react(),
  ],
}));
