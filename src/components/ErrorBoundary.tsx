import React from 'react';
import { AlertTriangle, Copy, RefreshCw, RotateCcw } from 'lucide-react';
import { exportDiagnosticsReport, recordTelemetry } from '../utils/telemetry';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  scope?: string;
  fallbackTitle?: string;
  compact?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  copied: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      copied: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    recordTelemetry('error', this.props.scope ?? 'react-boundary', error.message, {
      componentStack: (info.componentStack ?? '').slice(0, 200),
    });
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '', copied: false });
  };

  private handleCopyDiagnostics = async () => {
    try {
      await navigator.clipboard.writeText(exportDiagnosticsReport());
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2500);
    } catch {
      /* ignore clipboard failures */
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const title = this.props.fallbackTitle ?? 'Subsystem temporarily unavailable';

    if (this.props.compact) {
      return (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 p-6 text-center bg-slate-900/95 text-slate-100 border border-amber-500/40 rounded-lg h-full min-h-[260px]"
        >
          <AlertTriangle className="w-7 h-7 text-amber-400" />
          <div>
            <p className="font-semibold text-sm">{title}</p>
            <p className="text-xs text-slate-400 mt-1 max-w-md">{this.state.errorMessage}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-amber-500 text-slate-950 hover:bg-amber-400 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Retry panel
            </button>
            <button
              type="button"
              onClick={this.handleCopyDiagnostics}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 transition"
            >
              <Copy className="w-3.5 h-3.5" /> {this.state.copied ? 'Copied' : 'Copy diagnostics'}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div
        role="alert"
        className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-6"
      >
        <div className="max-w-lg w-full rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold">{title}</h1>
              <p className="text-xs text-slate-400">
                Threat Zone encountered an unexpected runtime fault.
              </p>
            </div>
          </div>

          <pre className="text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg p-3 overflow-x-auto text-amber-300">
            {this.state.errorMessage}
          </pre>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md bg-amber-500 text-slate-950 hover:bg-amber-400 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Recover view
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reload app
            </button>
            <button
              type="button"
              onClick={this.handleCopyDiagnostics}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 transition"
            >
              <Copy className="w-3.5 h-3.5" /> {this.state.copied ? 'Diagnostics copied' : 'Copy diagnostics'}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
