import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import type { RemoteConfig, ComponentConfig } from "@/types/remotes";
import { NavLink } from "react-router";

function App() {
  const [components, setComponents] = useState<Array<ComponentConfig>>([]);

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
    <div className="p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {components.map((component) => (
          <Card key={component.id} className="overflow-hidden">
            <CardHeader>
              <CardTitle>
                {component.title || `${component.app} - ${component.module}`}
              </CardTitle>
              <CardDescription>
                {component.app} / {component.module}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {component.description}
              </p>
            </CardContent>
            <CardFooter>
              <Button
                asChild
                variant={component.isEnabled ? "default" : "outline"}
                size="sm"
                disabled={!component.isEnabled}
              >
                {component.isEnabled ? (
                  <NavLink to={`/services/${component.id}`}>Show</NavLink>
                ) : (
                  "Show"
                )}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default App;
