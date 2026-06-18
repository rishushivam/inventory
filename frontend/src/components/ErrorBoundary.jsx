import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Route error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
          <div className="max-w-md rounded-lg border border-stone-200 bg-white p-6 text-center shadow-soft">
            <h1 className="text-xl font-semibold text-stone-950">Something went wrong</h1>
            <p className="mt-2 text-sm text-stone-600">Refresh the page or return to the dashboard.</p>
            <button type="button" className="btn-primary mt-5" onClick={() => window.location.assign("/dashboard")}>
              Go to dashboard
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
