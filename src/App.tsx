import { useState } from "react";
import "./App.css";
import { getServices } from "./config/remotesConfig";
import { getFederatedLoader } from "./utils/federatedImports.generated";
import { RemoteComponentLoader } from "./components/RemoteComponentLoader";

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
      <h1>Host Application</h1>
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
