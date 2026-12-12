/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      message: '',
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Application ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--t-bg)] p-6">
          <div className="w-full max-w-md rounded-2xl border border-[var(--t-border)] bg-[var(--t-surface)] p-6 text-center">
            <h1 className="font-display text-xl font-semibold text-[var(--t-masthead)]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[var(--t-text-secondary)]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[var(--t-accent)] px-5 py-2 text-xs font-semibold text-[var(--t-accent-text)] transition-colors hover:bg-[var(--t-accent-hover)]"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
