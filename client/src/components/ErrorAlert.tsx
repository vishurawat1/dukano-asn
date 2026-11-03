import React from 'react';
import { AlertCircle, AlertTriangle, SearchX, ServerCrash, RefreshCw } from 'lucide-react';
import { AppApiError } from '../services/api';

interface ErrorAlertProps {
  error: AppApiError | Error | null;
  onRetry?: () => void;
  onClear?: () => void;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({ error, onRetry, onClear }) => {
  if (!error) return null;

  const appError = error instanceof AppApiError ? error : null;
  const code = appError?.code || 'UNKNOWN_ERROR';
  const status = appError?.status || 500;

  // 404: Order Not Found
  if (code === 'ORDER_NOT_FOUND' || status === 404) {
    return (
      <div 
        role="alert" 
        className="w-full bg-amber-50/90 border border-amber-200/80 rounded-3xl p-5 sm:p-6 shadow-sm transition-all animate-fadeIn"
      >
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
            <SearchX className="w-6 h-6" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-amber-950">Shipment Not Found</h3>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-amber-200/60 text-amber-900">
                HTTP 404
              </span>
            </div>
            <p className="text-sm text-amber-900/90 leading-relaxed">
              {error.message || "We couldn't locate any order matching that number. Please check your order confirmation receipt or email."}
            </p>
            <div className="text-xs text-amber-800 bg-amber-100/60 p-3 rounded-xl space-y-1">
              <p className="font-semibold text-amber-900">Troubleshooting Steps:</p>
              <ul className="list-disc list-inside space-y-0.5 text-amber-800/90">
                <li>Verify your order ID format is <code className="font-mono font-bold">ORD-XXXX-XXX</code> (e.g. <code className="font-mono font-bold">ORD-7821-DEL</code>).</li>
                <li>Make sure there are no accidental spaces or typos.</li>
                <li>Or select one of the sample orders below to review.</li>
              </ul>
            </div>
            {onClear && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onClear}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-amber-700 hover:bg-amber-800 text-white transition cursor-pointer"
                >
                  Clear & Try Again
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 403: Verification Failed
  if (code === 'VERIFICATION_FAILED' || status === 403) {
    return (
      <div 
        role="alert" 
        className="w-full bg-rose-50 border border-rose-200 rounded-3xl p-5 sm:p-6 shadow-sm transition-all animate-fadeIn"
      >
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-700 shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-rose-950">Verification Information Mismatch</h3>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-rose-200/70 text-rose-900">
                HTTP 403
              </span>
            </div>
            <p className="text-sm text-rose-900/90 leading-relaxed">
              {error.message || 'The verification information provided does not match our records for this order.'}
            </p>
            <p className="text-xs text-rose-800 bg-rose-100/60 p-3 rounded-xl">
              🔒 For customer security and privacy, orders can only be viewed by providing the exact email address or phone number used during checkout.
            </p>
            {onClear && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onClear}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-rose-700 hover:bg-rose-800 text-white transition cursor-pointer"
                >
                  Check Verification Input
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 400: Validation Error
  if (code === 'VALIDATION_ERROR' || status === 400) {
    const details = appError?.details;
    return (
      <div 
        role="alert" 
        className="w-full bg-amber-50 border border-amber-200 rounded-3xl p-5 shadow-sm transition-all"
      >
        <div className="flex items-start gap-3.5">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-1">
            <h4 className="text-sm font-bold text-amber-950">Missing or Invalid Inputs</h4>
            <p className="text-xs text-amber-900">{error.message}</p>
            {details && typeof details === 'object' && (
              <ul className="text-xs text-amber-800 list-disc list-inside space-y-0.5 pt-1">
                {Object.entries(details).map(([field, msg]) => (
                  <li key={field}>
                    <span className="font-semibold capitalize">{field}</span>: {String(msg)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 500 / Network Error / Default
  return (
    <div 
      role="alert" 
      className="w-full bg-red-50 border border-red-200 rounded-3xl p-5 sm:p-6 shadow-sm transition-all animate-fadeIn"
    >
      <div className="flex items-start gap-4">
        <div className="w-11 h-11 rounded-2xl bg-red-100 flex items-center justify-center text-red-700 shrink-0">
          <ServerCrash className="w-6 h-6" />
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-red-950">Tracking Service Temporarily Unavailable</h3>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-red-200/80 text-red-900">
              {code}
            </span>
          </div>
          <p className="text-sm text-red-900/90 leading-relaxed">
            {error.message || 'We could not connect to the carrier tracking network. Please try again in a few moments.'}
          </p>
          <div className="pt-2 flex items-center gap-2">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white shadow-sm transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Request
              </button>
            )}
            {onClear && (
              <button
                type="button"
                onClick={onClear}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-900 hover:bg-red-100 transition cursor-pointer"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
