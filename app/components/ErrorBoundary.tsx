"use client";

import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/language-context';
import { analytics } from '@/services/analytics';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error boundary caught error:', error, errorInfo);
    
    // 追踪错误，但排除重试相关的错误和认证相关的错误
    const isRetryError = (error as any).isRetryFailure || 
                        (error as any).name === 'RetryError' ||
                        error.message?.includes('retry');
    
    const isAuthError = error.name === 'ClientFetchError' ||
                       error.message?.includes('Failed to fetch') ||
                       error.message?.includes('next-auth') ||
                       error.message?.includes('session') ||
                       error.message?.includes('ERR_ABORTED');
    
    // 检查是否是SSE/realtime相关错误
    const isSSEError = error.message?.includes('realtime') ||
                      error.message?.includes('EventSource') ||
                      error.message?.includes('text/event-stream') ||
                      error.stack?.includes('/api/realtime') ||
                      (error.message?.includes('ERR_ABORTED') && error.stack?.includes('EventSource'));
    
    if (!isRetryError && !isAuthError && !isSSEError) {
      analytics.trackError(error, 'ErrorBoundary');
    } else {
      console.debug('Skipping error tracking for retry/auth/SSE error:', {
        errorMessage: error.message,
        errorName: error.name,
        isRetryError,
        isAuthError,
        isSSEError
      });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 flex items-center justify-center">
          <div className="max-w-md w-full mx-4">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 text-center space-y-6">
              <div className="flex justify-center">
                <div className="p-4 bg-red-100 rounded-full">
                  <AlertCircle className="w-8 h-8 text-red-500" />
                </div>
              </div>
              
              <div className="space-y-2">
                <ErrorContent />
                {this.state.error && (
                  <details className="text-left mt-4">
                    <ErrorDetailsSummary />
                    <pre className="text-xs text-red-600 mt-2 p-3 bg-red-50 rounded-lg overflow-auto">
                      {this.state.error.message}
                    </pre>
                  </details>
                )}
              </div>
              
              <button
                onClick={this.handleRetry}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200"
              >
                <RefreshCw className="w-4 h-4" />
                <RetryButtonText />
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Error content component
function ErrorContent() {
  const { t } = useLanguage();
  return (
    <>
      <h3 className="text-xl font-semibold text-slate-900">{t('error.title')}</h3>
      <p className="text-slate-600">
        {t('error.description')}
      </p>
    </>
  );
}

// Error details summary component
function ErrorDetailsSummary() {
  const { t } = useLanguage();
  return (
    <summary className="text-sm text-slate-500 cursor-pointer hover:text-slate-700">
      {t('error.viewDetails')}
    </summary>
  );
}

// Retry button text component
function RetryButtonText() {
  const { t } = useLanguage();
  return t('error.retry');
}

export function LoadingSpinner({ message }: { message?: string }) {
  const { t } = useLanguage();
  const defaultMessage = message || t('common.loading');
  return (
    <div className="flex items-center justify-center p-8">
      <div className="text-center space-y-4">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <div className="text-slate-600">{defaultMessage}</div>
      </div>
    </div>
  );
}