import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";
import { dependencies } from "./package.json";
import path from "path";
import type { RemoteConfig, RemoteEntry } from "./src/types/remotes";

interface ResolvedRemotes {
  remotes: Record<string, RemoteEntry>;
  externalModules: string[];
}

async function fetchWithTimeout(
  url: string,
  timeoutMs: number = 5000,
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

async function resolveRemotes(
  apiBase: string,
  { retries = 2, verbose = false } = {},
): Promise<ResolvedRemotes> {
  const url = `${apiBase}/api/remotes`;
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      if (attempt > 0) {
        const delay = 1000 * attempt;
        if (verbose)
          console.log(
            `Retrying remote fetch in ${delay}ms (attempt ${attempt + 1})...`,
          );
        await new Promise((r) => setTimeout(r, delay));
      }

      const response = await fetchWithTimeout(url);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const remoteConfig = (await response.json()) as RemoteConfig[];

      const remotes = Object.fromEntries(
        remoteConfig.map((remote) => [
          remote.name,
          {
            type: "module" as const,
            name: remote.name,
            entry: `${remote.url}/mf-manifest.json`,
            entryGlobalName: remote.name,
            shareScope: "default",
          },
        ]),
      );

      const externalModules = remoteConfig.flatMap((remote) =>
        remote.components.map((c) => `${remote.name}/${c.module}`),
      );

      if (verbose) {
        console.log(
          `Resolved ${remoteConfig.length} remote(s):`,
          Object.keys(remotes),
        );
      }

      return { remotes, externalModules };
    } catch (err) {
      lastError = err;
    }
  }

  console.warn(
    `⚠ Failed to fetch remotes from ${url} after ${retries + 1} attempt(s):`,
    lastError instanceof Error ? lastError.message : lastError,
  );
  console.warn("Continuing with no remotes. Federation will be unavailable.");

  return { remotes: {}, externalModules: [] };
}

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiBase = env.VITE_API_BASE_URL || "http://localhost:5155";
  const isDev = mode === "development";

  const { remotes, externalModules } = await resolveRemotes(apiBase, {
    retries: isDev ? 1 : 3,
    verbose: isDev,
  });

  const mfConfig = {
    name: "host",
    filename: "remoteEntry.js",
    manifest: true,
    remotes,
    shared: {
      react: {
        requiredVersion: dependencies.react,
        singleton: true,
      },
    },
    dts: {
      consumeTypes: true, // ← fetch and consume types from remotes
    },
  };

  return {
    build: {
      target: "chrome89",
      external: externalModules,
    },
    server: {
      port: 4173,
      strictPort: true,
    },
    preview: {
      port: 4173,
      strictPort: true,
    },
    plugins: [
      federation(mfConfig), // ← shared config object
      react(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
