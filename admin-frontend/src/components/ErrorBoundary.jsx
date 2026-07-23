import React from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Admin UI Error Boundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 font-sans">
          <div className="bg-slate-800 border border-slate-700 rounded-3xl p-8 max-w-xl w-full text-center shadow-2xl space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/30">
              <ShieldAlert size={32} />
            </div>
            
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white">Interface Encountered an Error</h1>
              <p className="text-xs text-slate-400 font-medium mt-1">An unhandled exception occurred in the admin portal layout.</p>
            </div>

            {this.state.error && (
              <div className="bg-slate-950 p-4 rounded-2xl text-left border border-slate-800 overflow-x-auto max-h-40 text-xs font-mono text-rose-300">
                {this.state.error.toString()}
              </div>
            )}

            <button
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white text-xs font-extrabold transition-all shadow-lg shadow-blue-500/30"
            >
              <RefreshCw size={16} /> Reload Control Center
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
