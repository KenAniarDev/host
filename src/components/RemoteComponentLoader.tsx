import { lazy, Suspense, Component } from "react";
import type { ReactNode, ErrorInfo } from "react";
import type { FederatedModule } from "../utils/federatedImports.generated";

// Error Boundary for catching remote loading errors
interface ErrorBoundaryProps {
  children: ReactNode;
  moduleName: string;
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
      `Remote module error (${this.props.moduleName}):`,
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
          Failed to Load {this.props.moduleName}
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
  loader: () => FederatedModule;
  /** Name of the module for error messages */
  moduleName: string;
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
 *   moduleName="Remote Button"
 *   loadingMessage="Loading button component..."
 * />
 * ```
 */
export function RemoteComponentLoader({
  loader,
  moduleName,
  loadingMessage,
  componentProps = {},
  errorFallback,
  loadingFallback,
  onRetry,
}: RemoteComponentLoaderProps) {
  const LazyComponent = lazy(() =>
    loader().catch((error) => {
      console.error(`Failed to load ${moduleName}:`, error);
      throw new Error(
        `Remote module "${moduleName}" is not available. Please ensure it's running and accessible.`,
      );
    }),
  );

  return (
    <RemoteErrorBoundary
      moduleName={moduleName}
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
