import { loadRemote } from "@module-federation/runtime";

import { useState, useEffect } from "react";
function useRemoteModule<T>(id: string) {
  const [module, setModule] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    loadRemote<T>(id)
      .then((m) => setModule(m))
      .catch((e) => setError(e));
  }, [id]);

  return { module, error };
}

// usage
const TestPage = () => {
  const { module, error } =
    useRemoteModule<typeof import("remote/Send")>("remote/Send");

  if (error) return <div>Failed to load</div>;
  if (!module) return <div>Loading...</div>;

  return <module.Send />;
};

export default TestPage;
