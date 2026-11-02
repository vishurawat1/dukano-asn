import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { LookupForm } from './components/LookupForm';
import { OrderHeader } from './components/OrderHeader';
import { OrderTimeline } from './components/OrderTimeline';
import { OrderItems } from './components/OrderItems';
import { DeliveryCard } from './components/DeliveryCard';
import { SkeletonLoader } from './components/SkeletonLoader';
import { ErrorAlert } from './components/ErrorAlert';
import { SupportModal } from './components/SupportModal';
import { api, AppApiError } from './services/api';
import { Order, DemoOrderSummary } from './types';
import { PackageOpen, Sparkles } from 'lucide-react';

export const App: React.FC = () => {
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<AppApiError | Error | null>(null);
  const [demoSummaries, setDemoSummaries] = useState<DemoOrderSummary[]>([]);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [lastLookup, setLastLookup] = useState<{
    orderId: string;
    verificationValue: string;
    verificationType: 'email' | 'phone' | 'postalCode' | 'auto';
  } | null>(null);

  // Load demo order summaries on initial load
  useEffect(() => {
    api.fetchDemoOrders().then((demos) => {
      setDemoSummaries(demos);
    });
  }, []);

  // Handle URL parameters for direct link sharing e.g. ?orderId=ORD-7821-DEL&verify=sarah.jenkins@example.com
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlOrderId = params.get('orderId');
    const urlVerify = params.get('verify') || params.get('email') || params.get('phone');

    if (urlOrderId && urlVerify) {
      handleLookup(urlOrderId, urlVerify, 'auto');
    }
  }, []);

  const handleLookup = useCallback(
    async (
      orderId: string,
      verificationValue: string,
      verificationType: 'email' | 'phone' | 'postalCode' | 'auto' = 'auto',
      simulateError = false
    ) => {
      setIsLoading(true);
      setError(null);
      setLastLookup({ orderId, verificationValue, verificationType });

      try {
        const fetchedOrder = await api.lookupOrder(orderId, verificationValue, verificationType, simulateError);
        setOrder(fetchedOrder);

        // Update URL query parameters for shareability
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.set('orderId', orderId);
        newUrl.searchParams.set('verify', verificationValue);
        window.history.pushState({}, '', newUrl.toString());
      } catch (err: any) {
        setOrder(null);
        setError(err);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const handleReset = () => {
    setOrder(null);
    setError(null);
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete('orderId');
    newUrl.searchParams.delete('verify');
    window.history.pushState({}, '', newUrl.pathname);
  };

  const handleRetry = () => {
    if (lastLookup) {
      handleLookup(lastLookup.orderId, lastLookup.verificationValue, lastLookup.verificationType);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-brand-500 selection:text-white">
      {/* Sticky Navigation */}
      <Navbar
        onReset={handleReset}
        onOpenHelp={() => setIsHelpOpen(true)}
        hasActiveOrder={Boolean(order)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Loading State */}
        {isLoading && <SkeletonLoader />}

        {/* Error State with no loaded order */}
        {!isLoading && error && !order && (
          <div className="max-w-2xl mx-auto space-y-6">
            <ErrorAlert
              error={error}
              onRetry={handleRetry}
              onTryDemo={(orderId, email) => handleLookup(orderId, email, 'email')}
              onClear={() => setError(null)}
            />
            <LookupForm
              onLookup={handleLookup}
              isLoading={isLoading}
              demoSummaries={demoSummaries}
              initialOrderId={lastLookup?.orderId || ''}
              initialVerification={lastLookup?.verificationValue || ''}
            />
          </div>
        )}

        {/* Default Lookup Screen (No order, not loading, no error) */}
        {!isLoading && !error && !order && (
          <LookupForm
            onLookup={handleLookup}
            isLoading={isLoading}
            demoSummaries={demoSummaries}
          />
        )}

        {/* Order Details & Timeline View */}
        {!isLoading && order && (
          <div className="space-y-6 animate-fadeIn">
            {/* Header Identity & Status */}
            <OrderHeader order={order} onBack={handleReset} />

            {/* Progression Timeline (Completed, Current, Upcoming) */}
            <OrderTimeline
              timeline={order.timeline}
              currentStatus={order.status}
              activityLog={order.activityLog}
            />

            {/* Responsive Split Details (Items & Delivery Info) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Order Items & Pricing Breakdown (2 columns on large screens) */}
              <div className="lg:col-span-2">
                <OrderItems
                  items={order.items}
                  pricing={order.pricing}
                  payment={order.payment}
                />
              </div>

              {/* Delivery, Address & Carrier (1 column on large screens) */}
              <div className="lg:col-span-1 space-y-6">
                <DeliveryCard
                  delivery={order.delivery}
                  customer={order.customer}
                  notes={order.notes}
                />

                {/* Need Help Banner */}
                <div className="bg-slate-100 rounded-3xl border border-slate-200/80 p-5 text-center space-y-2">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Questions about your delivery?
                  </h4>
                  <p className="text-xs text-slate-500">
                    Our team is here to assist you with address changes, carrier inquiries, or order adjustments.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsHelpOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-800 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-sm transition hover:shadow cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                    <span>Contact Support</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white/60 py-6 text-center text-xs text-slate-400 no-print">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PackageOpen className="w-4 h-4 text-slate-400" />
            <span className="font-semibold text-slate-600">Dukanoo Order Tracking Demo</span>
          </div>
          <p>
            Assessment Project • React.js + Node.js + Express.js + PostgreSQL
          </p>
        </div>
      </footer>

      {/* Support FAQ Modal */}
      <SupportModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
};

export default App;
