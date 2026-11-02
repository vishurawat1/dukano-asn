import React, { useState, useEffect } from 'react';
import { Search, Mail, Phone, MapPin, Sparkles, X, ArrowRight, Loader2, Bug, CheckCircle2, Clock, Truck } from 'lucide-react';
import { DemoOrderSummary } from '../types';

interface LookupFormProps {
  onLookup: (orderId: string, verificationValue: string, verificationType: 'email' | 'phone' | 'postalCode' | 'auto', simulateError?: boolean) => void;
  isLoading: boolean;
  demoSummaries: DemoOrderSummary[];
  initialOrderId?: string;
  initialVerification?: string;
}

export const LookupForm: React.FC<LookupFormProps> = ({
  onLookup,
  isLoading,
  demoSummaries,
  initialOrderId = '',
  initialVerification = '',
}) => {
  const [orderId, setOrderId] = useState(initialOrderId);
  const [verificationValue, setVerificationValue] = useState(initialVerification);
  const [verificationType, setVerificationType] = useState<'email' | 'phone' | 'postalCode'>('email');
  const [validationErrors, setValidationErrors] = useState<{ orderId?: string; verification?: string }>({});

  useEffect(() => {
    if (initialOrderId) setOrderId(initialOrderId);
    if (initialVerification) setVerificationValue(initialVerification);
  }, [initialOrderId, initialVerification]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const errors: { orderId?: string; verification?: string } = {};
    if (!orderId.trim()) {
      errors.orderId = 'Please enter your Order ID.';
    }
    if (!verificationValue.trim()) {
      errors.verification = `Please enter your ${
        verificationType === 'email' ? 'email address' : verificationType === 'phone' ? 'phone number' : 'billing ZIP code'
      }.`;
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors({});
    onLookup(orderId.trim(), verificationValue.trim(), verificationType);
  };

  const fillDemo = (demo: DemoOrderSummary, type: 'email' | 'phone' = 'email') => {
    setOrderId(demo.orderId);
    setVerificationType(type);
    const value = type === 'email' ? demo.email : demo.phone;
    setVerificationValue(value);
    setValidationErrors({});
    onLookup(demo.orderId, value, type);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'delivered':
        return { label: 'Delivered', bg: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: CheckCircle2 };
      case 'dispatched':
        return { label: 'Dispatched', bg: 'bg-blue-100 text-blue-800 border-blue-200', icon: Truck };
      case 'preparing':
        return { label: 'Preparing', bg: 'bg-amber-100 text-amber-800 border-amber-200', icon: Clock };
      case 'confirmed':
        return { label: 'Confirmed', bg: 'bg-indigo-100 text-indigo-800 border-indigo-200', icon: CheckCircle2 };
      case 'pending':
        return { label: 'Pending', bg: 'bg-slate-100 text-slate-800 border-slate-200', icon: Clock };
      default:
        return { label: status, bg: 'bg-slate-100 text-slate-800 border-slate-200', icon: Clock };
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8 animate-fadeIn">
      {/* Main Lookup Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 p-6 sm:p-8 transition-all">
        <div className="text-center max-w-lg mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            <span>Real-Time Order Tracking</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Track Your Order
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Enter your order ID and verification method to view live status updates, delivery timeline, and item details.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Order ID Input */}
          <div>
            <label htmlFor="orderId" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Demo Order ID <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-5 h-5" />
              </div>
              <input
                id="orderId"
                type="text"
                value={orderId}
                onChange={(e) => {
                  setOrderId(e.target.value.toUpperCase());
                  if (validationErrors.orderId) {
                    setValidationErrors((prev) => ({ ...prev, orderId: undefined }));
                  }
                }}
                placeholder="e.g. ORD-7821-DEL"
                autoComplete="off"
                spellCheck="false"
                className={`w-full pl-11 pr-10 py-3.5 rounded-xl border text-sm font-mono font-medium transition focus:outline-none focus:ring-2 ${
                  validationErrors.orderId
                    ? 'border-rose-300 bg-rose-50/50 focus:ring-rose-500/20 text-rose-900'
                    : 'border-slate-300 focus:border-brand-500 focus:ring-brand-500/20 text-slate-900'
                }`}
              />
              {orderId && (
                <button
                  type="button"
                  onClick={() => setOrderId('')}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {validationErrors.orderId && (
              <p className="mt-1.5 text-xs text-rose-600 font-medium">{validationErrors.orderId}</p>
            )}
          </div>

          {/* Verification Tab Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="verificationValue" className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Verification Method <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setVerificationType('email');
                    setValidationErrors({});
                  }}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition ${
                    verificationType === 'email'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Email
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVerificationType('phone');
                    setValidationErrors({});
                  }}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition ${
                    verificationType === 'phone'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Phone
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVerificationType('postalCode');
                    setValidationErrors({});
                  }}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition ${
                    verificationType === 'postalCode'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  ZIP
                </button>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                {verificationType === 'email' && <Mail className="w-5 h-5" />}
                {verificationType === 'phone' && <Phone className="w-5 h-5" />}
                {verificationType === 'postalCode' && <MapPin className="w-5 h-5" />}
              </div>
              <input
                id="verificationValue"
                type={verificationType === 'email' ? 'email' : verificationType === 'phone' ? 'tel' : 'text'}
                value={verificationValue}
                onChange={(e) => {
                  setVerificationValue(e.target.value);
                  if (validationErrors.verification) {
                    setValidationErrors((prev) => ({ ...prev, verification: undefined }));
                  }
                }}
                placeholder={
                  verificationType === 'email'
                    ? 'e.g. sarah.jenkins@example.com'
                    : verificationType === 'phone'
                    ? 'e.g. (555) 234-5678'
                    : 'e.g. 94107'
                }
                autoComplete={verificationType === 'email' ? 'email' : 'tel'}
                className={`w-full pl-11 pr-10 py-3.5 rounded-xl border text-sm transition focus:outline-none focus:ring-2 ${
                  validationErrors.verification
                    ? 'border-rose-300 bg-rose-50/50 focus:ring-rose-500/20 text-rose-900'
                    : 'border-slate-300 focus:border-brand-500 focus:ring-brand-500/20 text-slate-900'
                }`}
              />
              {verificationValue && (
                <button
                  type="button"
                  onClick={() => setVerificationValue('')}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {validationErrors.verification && (
              <p className="mt-1.5 text-xs text-rose-600 font-medium">{validationErrors.verification}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed group cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Retrieving Order Data...</span>
              </>
            ) : (
              <>
                <span>View Order Progress</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Demo Order Selectors */}
      <div className="bg-slate-100/90 rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-600" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Instant Demo Orders (Click to Test)
            </h2>
          </div>
          <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">
            5 Stages Available
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {demoSummaries.map((demo) => {
            const badge = getStatusBadge(demo.status);
            const Icon = badge.icon;
            const isSelected = orderId === demo.orderId;

            return (
              <button
                key={demo.orderId}
                type="button"
                onClick={() => fillDemo(demo, 'email')}
                className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-white border-brand-500 shadow-md ring-2 ring-brand-500/20'
                    : 'bg-white/80 hover:bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-2">
                  <span className="font-mono font-bold text-xs text-slate-900">
                    {demo.orderId}
                  </span>
                  <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.bg}`}>
                    <Icon className="w-3 h-3" />
                    {badge.label}
                  </span>
                </div>
                <div className="text-xs text-slate-500 truncate mb-1">
                  Customer: <span className="text-slate-800 font-medium">{demo.customerName}</span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono truncate">
                  {demo.email}
                </div>
              </button>
            );
          })}
        </div>

        {/* QA Edge Case Buttons */}
        <div className="pt-3 border-t border-slate-200/60 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <Bug className="w-3.5 h-3.5 text-slate-400" />
            Test Error States:
          </span>
          <button
            type="button"
            onClick={() => onLookup('ORD-NON-EXISTENT-404', 'sarah.jenkins@example.com', 'email')}
            className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-amber-300 hover:bg-amber-50 text-slate-700 transition"
          >
            404 Not Found
          </button>
          <button
            type="button"
            onClick={() => onLookup('ORD-7821-DEL', 'wrong.customer@gmail.com', 'email')}
            className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-slate-700 transition"
          >
            403 Bad Verification
          </button>
          <button
            type="button"
            onClick={() => onLookup('ORD-7821-DEL', 'sarah.jenkins@example.com', 'email', true)}
            className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-red-300 hover:bg-red-50 text-slate-700 transition"
          >
            500 Server Error
          </button>
        </div>
      </div>
    </div>
  );
};
