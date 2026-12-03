import { Component } from "react";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import Button from "./ui/Button";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env.DEV) {
      console.error("Uncaught application error:", error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-page p-4 text-fg">
          <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-8 text-center shadow-sm">
            <div
              className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400"
              aria-hidden="true"
            >
              <AlertTriangle className="size-6" />
            </div>

            <h1 className="text-xl font-bold text-fg">Something went wrong</h1>
            <p className="mt-2 text-sm text-fg-muted">
              An unexpected error occurred while rendering this page. You can
              try again or return to the dashboard.
            </p>

            {import.meta.env.DEV && this.state.error?.message && (
              <pre className="mt-4 max-h-32 overflow-auto rounded-lg border border-line bg-surface-muted p-3 text-left text-xs text-red-600 dark:text-red-400">
                {this.state.error.message}
              </pre>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="secondary"
                leftIcon={<RotateCcw className="size-4" />}
                onClick={this.handleReset}
              >
                Try Again
              </Button>
              <Button
                leftIcon={<Home className="size-4" />}
                onClick={() => window.location.assign("/")}
              >
                Go to Dashboard
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
