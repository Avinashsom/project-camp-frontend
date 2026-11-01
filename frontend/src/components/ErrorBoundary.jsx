import { Component } from "react";

// Catches unexpected render errors so one bug does not leave a blank screen
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) console.error(error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-2xl font-semibold">Something broke on this page</h1>
        <p className="max-w-md text-ink-600">Reload the page to try again. If it keeps happening, let your administrator know.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg bg-spruce-700 px-4 py-2 text-sm font-semibold text-white hover:bg-spruce-800"
        >
          Reload page
        </button>
      </div>
    );
  }
}
