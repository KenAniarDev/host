import { lazy, Suspense, Component } from "react";
import type { ReactNode, ErrorInfo } from "react";
import type { FederatedModule } from "@/scripts/federatedImports.generated";
import { getFederatedLoader } from "@/scripts/federatedImports.generated";

// Error Boundary for catching remote loading errors
interface ErrorBoundaryProps {
  children: ReactNode;
  moduleId: string;
  onRetry?: () => void;
  errorFallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class RemoteErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  constructor(props: ErrorBoundaryProps) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(
      `Remote module error (${this.props.moduleId}):`,
      error,
      errorInfo,
    );
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onRetry) {
      this.props.onRetry();
    } else {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      // Use custom errorFallback if provided
      if (this.props.errorFallback) {
        return this.props.errorFallback;
      }

      // Default error UI
      return (
        <div>
          Failed to Load {this.props.moduleId}
          {this.state.error?.message ||
            "The remote application could not be reached."}
          <button onClick={this.handleRetry}>Retry</button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Loading fallback component
const LoadingFallback = ({ message }: { message?: string }) => (
  <div>{message && <h4>{message}</h4>}</div>
);

// Main RemoteComponentLoader props
interface RemoteComponentLoaderProps {
  /** The lazy-loaded remote component */
  /** Name of the module for error messages */
  moduleId: string;
  /** Optional loading message */
  loadingMessage?: string;
  /** Optional props to pass to the remote component */
  componentProps?: Record<string, any>;
  /** Optional custom error component */
  errorFallback?: ReactNode;
  /** Optional custom loading component */
  loadingFallback?: ReactNode;
  /** Optional retry callback */
  onRetry?: () => void;
}

/**
 * RemoteComponentLoader - Handles loading remote components with error handling
 *
 * @example
 * ```tsx
 * <RemoteComponentLoader
 *   loader={() => import("remoteApp/Button")}
 *   moduleId="Remote Button"
 *   loadingMessage="Loading button component..."
 * />
 * ```
 */
export function RemoteComponentLoader({
  moduleId,
  loadingMessage,
  componentProps = {},
  errorFallback,
  loadingFallback,
  onRetry,
}: RemoteComponentLoaderProps) {
  let loader: () => FederatedModule;

  try {
    loader = getFederatedLoader(moduleId);
  } catch (error) {
    console.error(`Federated module lookup failed (${moduleId}):`, error);

    if (errorFallback) {
      return <>{errorFallback}</>;
    }

    return (
      <div>
        Failed to Load {moduleId}
        {error instanceof Error ? error.message : "Module not found."}
        <button onClick={onRetry ?? (() => window.location.reload())}>
          Retry
        </button>
      </div>
    );
  }

  const LazyComponent = lazy(() =>
    loader().catch((error) => {
      console.error(`Failed to load ${moduleId}:`, error);
      throw new Error(
        `Remote module "${moduleId}" is not available. Please ensure it's running and accessible.`,
      );
    }),
  );

  return (
    <RemoteErrorBoundary
      moduleId={moduleId}
      onRetry={onRetry}
      errorFallback={errorFallback}
    >
      <Suspense
        fallback={
          loadingFallback || <LoadingFallback message={loadingMessage} />
        }
      >
        <LazyComponent {...componentProps} />
      </Suspense>
    </RemoteErrorBoundary>
  );
}

export default RemoteComponentLoader;
