#!/usr/bin/env ts-node

/**
 * generate-federated-modules.ts
 *
 * Fetches remote configurations from the API and generates:
 *   1. utils/federatedImports.generated.ts - Dynamic import map
 *   2. remotes.d.ts - TypeScript module declarations
 *
 * Usage:
 *   npx ts-node generate-federated-modules.ts
 *   # or with env override:
 *   REMOTES_API_URL=http://localhost:5155/api/remotes npx ts-node generate-federated-modules.ts
 */

import fs from "fs";
import path from "path";
import type { RemoteConfig } from "../types/remotes";

const API_URL =
  process.env.REMOTES_API_URL ?? "http://localhost:5155/api/remotes";

const OUTPUT_DIR = path.resolve(import.meta.dirname);
const FEDERATED_IMPORTS_PATH = path.join(
  OUTPUT_DIR,
  "federatedImports.generated.ts",
);
const REMOTES_DTS_PATH = path.join(OUTPUT_DIR, "remotes.d.ts");

async function fetchRemoteConfigs(): Promise<RemoteConfig[]> {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: { accept: "*/*" },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch remotes: ${response.status} ${response.statusText}`,
    );
  }

  return response.json() as Promise<RemoteConfig[]>;
}

function generateFederatedImports(remotes: RemoteConfig[]): string {
  const enabledRemotes = remotes
    .map((r) => ({
      ...r,
      components: r.components.filter((c) => c.isEnabled),
    }))
    .filter((r) => r.components.length > 0);

  const moduleEntries = enabledRemotes
    .map((remote) => {
      const imports = remote.components
        .map(
          (c) => `    ${c.module}: () => import("${remote.name}/${c.module}"),`,
        )
        .join("\n");

      return `  "${remote.name}": {\n${imports}\n  },`;
    })
    .join("\n");

  return `// Auto-generated file - DO NOT EDIT
// Generated from remotes config API on ${new Date().toISOString()}

export type FederatedModule = () => Promise<any>;

interface FederatedModules {
  [app: string]: {
    [module: string]: FederatedModule;
  };
}

export const federatedModules: FederatedModules = {
${moduleEntries}
};

export const getFederatedLoader = (
  app: string,
  module: string,
): (() => FederatedModule) => {
  const loader = federatedModules[app]?.[module];

  if (!loader) {
    throw new Error(\`Federated module \${app}/\${module} not found\`);
  }

  return loader;
};
`;
}

function generateRemotesDts(remotes: RemoteConfig[]): string {
  const enabledRemotes = remotes
    .map((r) => ({
      ...r,
      components: r.components.filter((c) => c.isEnabled),
    }))
    .filter((r) => r.components.length > 0);

  const declarations = enabledRemotes
    .flatMap((remote) =>
      remote.components.map(
        (c) => `declare module "${remote.name}/${c.module}" {
  const ${c.module}: React.ComponentType<RemoteProps>;
  export default ${c.module};
}`,
      ),
    )
    .join("\n\n");

  return `// Auto-generated file - DO NOT EDIT
// Generated from remotes config API on ${new Date().toISOString()}

type RemoteProps = {
  title?: string;
};

${declarations}
`;
}

// ---------------------------------------------------------------------------
// Write helpers
// ---------------------------------------------------------------------------

function writeFileWithDirs(filePath: string, content: string): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content, "utf-8");
  console.log(`✅ Generated: ${path.relative(process.cwd(), filePath)}`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  console.log(`🔄 Fetching remote configs from ${API_URL}...\n`);

  const remotes = await fetchRemoteConfigs();

  console.log(
    `📦 Found ${remotes.length} remote(s) with ${remotes.reduce((sum, r) => sum + r.components.length, 0)} component(s)\n`,
  );

  // Log summary
  for (const remote of remotes) {
    const enabled = remote.components.filter((c) => c.isEnabled);
    const disabled = remote.components.filter((c) => !c.isEnabled);
    console.log(`  ${remote.name} (${remote.url})`);
    for (const c of enabled) {
      console.log(`    ✅ ${c.module}`);
    }
    for (const c of disabled) {
      console.log(`    ⛔ ${c.module} (disabled)`);
    }
  }

  console.log();

  // Generate files
  writeFileWithDirs(FEDERATED_IMPORTS_PATH, generateFederatedImports(remotes));
  writeFileWithDirs(REMOTES_DTS_PATH, generateRemotesDts(remotes));

  console.log("\n🎉 Done!");
}

main().catch((err) => {
  console.error("❌ Error:", err.message ?? err);
  process.exit(1);
});
