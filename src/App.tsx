import { useEffect, useState } from "react";
import { getFederatedLoader } from "./scripts/federatedImports.generated";
import { RemoteComponentLoader } from "./components/RemoteComponentLoader";
import { Button } from "@/components/ui/button";
import type { RemoteConfig, ComponentConfig } from "./types/remotes";

type Service = {
  remote: string;
  module: string;
};

function App() {
  const [components, setComponents] = useState<Array<ComponentConfig>>([]);

  const [componentKey, setComponentKey] = useState<Service>({
    remote: "remote",
    module: "Send",
  });

  useEffect(() => {
    const fetchRemotes = async () => {
      const apiBase =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:5155";

      console.log(`API Base URL: ${apiBase}`);

      const response = await fetch(`${apiBase}/api/remotes`);

      if (!response.ok) {
        throw new Error(
          `Failed to fetch remotes: ${response.status} ${response.statusText}`,
        );
      }

      const remoteConfig: Array<RemoteConfig> =
        (await response.json()) as Array<RemoteConfig>;

      const components = remoteConfig.flatMap((remote) =>
        remote.components.map((component) => ({
          ...component,
          app: remote.name,
        })),
      );
      console.log(components);
      setComponents(components);
    };

    fetchRemotes();
  }, []);

  return (
    <>
      <Button>test</Button>
      <div className="bg-primary-100 p-4 mb-4">
        <h1 className="text-4xl text-primary-500">Host Application</h1>
      </div>
      {components.map((component) => (
        <li key={component.id}>
          {component.app} - {component.module}{" "}
          <button
            onClick={() =>
              setComponentKey({
                remote: component.app,
                module: component.module,
              })
            }
          >
            show
          </button>
        </li>
      ))}
      {componentKey.remote}/{componentKey.module}:
      <RemoteComponentLoader
        key={`${componentKey.remote}/${componentKey.module}`}
        moduleName={componentKey.module}
        loader={getFederatedLoader(componentKey.remote, componentKey.module)}
      />
    </>
  );
}

export default App;
