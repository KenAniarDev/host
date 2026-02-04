import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";
import { dependencies } from "./package.json";
import fs from "fs";
import path from "path";

export default defineConfig(({ mode }) => {
  const loadedEnv = loadEnv(mode, process.cwd(), "");
  const env = loadedEnv.VITE_ENVIRONTMENT || mode;

  console.log(`Loading config for environment: ${env}`);

  // Dynamically load the remote config
  const configPath = path.join(process.cwd(), `src/config/remotes.${env}.json`);

  if (!fs.existsSync(configPath)) {
    throw new Error(`Config file not found: ${configPath}`);
  }

  const remoteConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));

  const remotes = Object.entries(remoteConfig.remotes).reduce(
    (acc, [key, value]: [string, any]) => {
      acc[key] = {
        type: "module",
        name: key,
        entry: value.url,
        entryGlobalName: key,
        shareScope: "default",
      };
      return acc;
    },
    {} as Record<string, any>,
  );

  console.log("Loaded remotes:", remotes);

  return {
    build: {
      target: "chrome89",
    },
    plugins: [
      federation({
        name: "host",
        remotes,
        dts: false,
      }),
      react(),
    ],
  };
});
