import { lazy, Suspense, useState } from "react";
import "./App.css";
import RemoteErrorBoundary from "./components/RemoteErrorBoundary";

function App() {
  const [count, setCount] = useState(0);

  const Remote = lazy(
    // @ts-expect-error
    async () => import("remote/remote-app"),
  );

  const Remote1 = lazy(
    // @ts-expect-error
    async () => import("remote1/Send"),
  );

  const Remote2 = lazy(
    // @ts-expect-error
    async () => import("remote2/NewPawn"),
  );

  return (
    <>
      <h1>Host Application</h1>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>

      <RemoteErrorBoundary
        fallback={
          <div style={{ padding: "20px", border: "2px solid red" }}>
            <h3>🚨 Oops! Something went wrong</h3>
            <p>Cannot load the remote application.</p>
            <button onClick={() => window.location.reload()}>Try Again</button>
          </div>
        }
      >
        <Suspense fallback={<div>Loading...</div>}>
          <Remote />
        </Suspense>
      </RemoteErrorBoundary>

      <RemoteErrorBoundary
        fallback={
          <div style={{ padding: "20px", border: "2px solid red" }}>
            <h3>🚨 Oops! Something went wrong</h3>
            <p>Cannot load the remote 1 application.</p>
            <button onClick={() => window.location.reload()}>Try Again</button>
          </div>
        }
      >
        <Suspense fallback={<div>Loading...</div>}>
          <Remote1 />
        </Suspense>
      </RemoteErrorBoundary>

      <RemoteErrorBoundary
        fallback={
          <div style={{ padding: "20px", border: "2px solid red" }}>
            <h3>🚨 Oops! Something went wrong</h3>
            <p>Cannot load the remote 1 application.</p>
            <button onClick={() => window.location.reload()}>Try Again</button>
          </div>
        }
      >
        <Suspense fallback={<div>Loading...</div>}>
          <Remote2 />
        </Suspense>
      </RemoteErrorBoundary>
    </>
  );
}

export default App;
