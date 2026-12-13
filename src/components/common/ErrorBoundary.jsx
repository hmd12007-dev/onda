import { Component } from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { logError } from '@/utils/logger';
import { captureError } from '@/utils/errorTracking';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    logError(error, { context: { componentStack: info?.componentStack?.slice(0, 500) } });
    captureError(error, {
      type: 'react_error_boundary',
      componentStack: info?.componentStack?.slice(0, 500),
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-surface-void bg-aurora-subtle px-4">
          <div className="glass-panel-strong max-w-md rounded-3xl p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <h1 className="font-display text-2xl font-bold text-ink-primary">
              Something went out of tune
            </h1>
            <p className="mt-2 text-sm text-ink-secondary">
              {this.state.error?.message ||
                'An unexpected rendering error occurred. Reload to restore your session.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button onClick={this.handleReset} leftIcon={<RotateCcw className="h-4 w-4" />}>
                Reload App
              </Button>
              <Button
                variant="glass"
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  window.location.href = '/';
                }}
                leftIcon={<Home className="h-4 w-4" />}
              >
                Go Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
