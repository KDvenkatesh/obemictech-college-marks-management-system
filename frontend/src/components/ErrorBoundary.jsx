import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an unhandled rendering error:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col items-center max-w-md">
            <div className="h-16 w-16 rounded-2xl bg-rose-650/15 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-6 animate-bounce">
              <AlertCircle size={32} />
            </div>
            <h1 className="text-xl font-bold text-slate-100 tracking-wide uppercase">Something Went Wrong</h1>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              An unhandled rendering exception occurred. Try reloading the application. If the problem persists, contact system support.
            </p>
            {this.state.error && (
              <pre className="mt-4 p-4 bg-slate-900 border border-slate-800 rounded-xl text-[10px] text-rose-400 font-mono text-left w-full overflow-x-auto">
                {this.state.error.toString()}
              </pre>
            )}
            <button
              onClick={this.handleReload}
              className="mt-6 flex items-center gap-2 bg-indigo-650 hover:bg-indigo-600 text-white font-semibold text-xs px-5 py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/10"
            >
              <RotateCcw size={14} />
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
