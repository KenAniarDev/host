import { useState } from "react";
import { getServices } from "./config/remotesConfig";
import { getFederatedLoader } from "./utils/federatedImports.generated";
import { RemoteComponentLoader } from "./components/RemoteComponentLoader";
import { Button } from "@/components/ui/button";

type Service = {
  remote: string;
  module: string;
};

function App() {
  const services = getServices();
  const [componentKey, setComponentKey] = useState<Service>({
    remote: "remote",
    module: "Send",
  }); // For remounting on retry

  return (
    <>
      <Button>test</Button>
      <div className="bg-primary-100 p-4 mb-4">
        <h1 className="text-4xl text-primary-500">Host Application</h1>
      </div>
      {services.map((service) => (
        <li key={service.id}>
          {service.app} - {service.module}{" "}
          <button
            onClick={() =>
              setComponentKey({
                remote: service.app,
                module: service.module,
              })
            }
          >
            show
          </button>
        </li>
      ))}
      {componentKey.remote}/{componentKey.module}:
      <RemoteComponentLoader
        moduleName={componentKey.module}
        loader={getFederatedLoader(componentKey.remote, componentKey.module)}
      />
    </>
  );
}

export default App;
