import React from 'react';
import logger from '../utils/logger';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorId: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    const errorId = `ERR-${Date.now()}`;
    this.setState({ errorId });

    // TRANSMIT ERROR TO THE VAULT
    logger.fatal('Application Crash Detected', {
      errorId,
      errorMessage: error.message,
      errorStack: error.stack,
      componentStack: errorInfo.componentStack,
      url: window.location.href,
      userAgent: navigator.userAgent
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center bg-kingdom-black text-premium-white p-6 text-center">
          <div className="w-20 h-20 bg-alert-red/20 rounded-full flex items-center justify-center mb-6">
            <svg className="w-10 h-10 text-alert-red" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-3xl font-display mb-4 text-royal-gold uppercase tracking-widest">The Kingdom encountered a rift.</h2>
          <p className="text-muted-gray mb-2 max-w-md font-mono text-xs uppercase tracking-widest">
            Our royal mages have been alerted.
          </p>
          {this.state.errorId && (
            <p className="text-[10px] text-royal-gold/50 font-mono mb-8 uppercase tracking-tighter">
              Reference ID: {this.state.errorId}
            </p>
          )}
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-royal-gold text-kingdom-black font-mono uppercase tracking-widest hover:bg-premium-white transition-all duration-300 shadow-lg shadow-royal-gold/20"
          >
            Re-enter the Kingdom
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;