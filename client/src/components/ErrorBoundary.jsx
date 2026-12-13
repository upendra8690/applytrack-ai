import { Component } from 'react';
import Button from './Button.jsx';

// Catches unexpected rendering errors, so the visitor sees a recovery screen instead of a blank page.
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // Details go to the browser console for debugging. They are never shown on screen.
    console.error('ApplyTrack AI hit an unexpected error.', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        role="alert"
        className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center dark:bg-slate-950"
      >
        <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Something went wrong</h1>
        <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
          The page stopped unexpectedly. Reloading usually fixes it. Your saved applications are stored on the server and
          are not affected.
        </p>
        <Button onClick={() => window.location.reload()}>Reload page</Button>
      </div>
    );
  }
}
