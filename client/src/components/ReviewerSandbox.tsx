import React, { useState } from 'react';
import { 
  Sliders, 
  FastForward, 
  Play, 
  Pause, 
  RotateCcw, 
  X, 
  Radio, 
  CheckCircle2, 
  Clock, 
  Truck, 
  Package, 
  PlusCircle, 
  Database,
  ChevronUp
} from 'lucide-react';
import { Order, OrderStatus, DemoOrderSummary } from '../types';

interface ReviewerSandboxProps {
  currentOrder: Order | null;
  sampleOrders: DemoOrderSummary[];
  onSelectOrder: (orderId: string, email: string) => void;
  onAdvanceStage: () => Promise<void>;
  onSetStatus: (status: OrderStatus) => Promise<void>;
  onResetOrder: () => Promise<void>;
  onOpenCreateOrder: () => void;
  onTriggerError: (type: '404' | '403' | '500') => void;
  isAdvancing: boolean;
}

export const ReviewerSandbox: React.FC<ReviewerSandboxProps> = ({
  currentOrder,
  sampleOrders,
  onSelectOrder,
  onAdvanceStage,
  onSetStatus,
  onResetOrder,
  onOpenCreateOrder,
  onTriggerError,
  isAdvancing,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [countdown, setCountdown] = useState(5);

  // Auto-play timer effect
  React.useEffect(() => {
    let interval: any = null;
    if (autoPlay && currentOrder && currentOrder.status !== 'delivered' && currentOrder.status !== 'cancelled') {
      interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            onAdvanceStage();
            return 5;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setCountdown(5);
      if (currentOrder && (currentOrder.status === 'delivered' || currentOrder.status === 'cancelled')) {
        setAutoPlay(false);
      }
    }
    return () => clearInterval(interval);
  }, [autoPlay, currentOrder, onAdvanceStage]);

  const stages: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'dispatched', 'delivered'];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle2 className="w-3 h-3 text-emerald-500" />;
      case 'dispatched':
        return <Truck className="w-3 h-3 text-blue-500" />;
      case 'preparing':
        return <Package className="w-3 h-3 text-amber-500" />;
      case 'confirmed':
        return <CheckCircle2 className="w-3 h-3 text-indigo-500" />;
      default:
        return <Clock className="w-3 h-3 text-slate-400" />;
    }
  };

  return (
    <>
      {/* Floating Toggle Pill (Always visible in bottom-right corner) */}
      <aside 
        aria-label="Reviewer toolkit" 
        className="fixed bottom-5 right-5 z-40 no-print"
      >
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full font-bold text-xs shadow-2xl transition-all cursor-pointer border ${
            isOpen
              ? 'bg-slate-950 text-white border-slate-700'
              : 'bg-slate-900/95 hover:bg-slate-900 text-white border-slate-700/80 hover:scale-105 shadow-brand-500/10'
          }`}
          title="Open Reviewer Evaluation Toolkit"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-500"></span>
          </span>
          <span className="tracking-wide">Reviewer Toolkit</span>
          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
            {isOpen ? 'Close' : 'Inspect'}
          </span>
          <ChevronUp className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </aside>

      {/* Slide-Up Toolkit Drawer */}
      {isOpen && (
        <div 
          role="region" 
          aria-label="Reviewer controls panel" 
          className="fixed bottom-20 right-5 z-40 w-96 max-w-[calc(100vw-2.5rem)] bg-slate-900 text-white rounded-3xl shadow-2xl border border-slate-800 p-5 space-y-4 no-print animate-fadeIn max-h-[80vh] overflow-y-auto"
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-brand-500/20 border border-brand-500/40 flex items-center justify-center text-brand-400">
                <Sliders className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Assessment Evaluation Sandbox
                </h4>
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <Database className="w-2.5 h-2.5" />
                    PostgreSQL Active
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-brand-400">
                    <Radio className="w-2.5 h-2.5 animate-pulse" />
                    SSE Live Sync
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Section 1: Quick Load Sample Orders */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                1. Switch Sample Orders
              </span>
              <span className="text-[10px] text-slate-500 font-medium">5 States</span>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {sampleOrders.map((sample) => {
                const isSelected = currentOrder?.id === sample.orderId;
                return (
                  <button
                    key={sample.orderId}
                    type="button"
                    onClick={() => {
                      onSelectOrder(sample.orderId, sample.email);
                    }}
                    className={`p-2.5 rounded-xl border text-left text-xs transition flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-slate-800 border-brand-500 text-white'
                        : 'bg-slate-950/60 hover:bg-slate-800/80 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {getStatusIcon(sample.status)}
                      <span className="font-mono font-bold text-[11px]">{sample.orderId}</span>
                      <span className="text-slate-400 text-[11px] truncate max-w-[100px]">{sample.customerName}</span>
                    </div>
                    <span className="text-[10px] font-semibold capitalize text-slate-400 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
                      {sample.status}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Active Lifecycle Controls (if order loaded) */}
          {currentOrder && (
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  2. Lifecycle Progression Engine
                </span>
                <span className="text-[10px] text-brand-400 font-mono uppercase font-bold">
                  {currentOrder.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={isAdvancing || currentOrder.status === 'delivered' || currentOrder.status === 'cancelled'}
                  onClick={() => onAdvanceStage()}
                  className="p-2 rounded-xl text-xs font-bold bg-brand-500 hover:bg-brand-400 text-slate-950 transition flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer shadow-sm"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  <span>Advance Stage</span>
                </button>

                <button
                  type="button"
                  disabled={currentOrder.status === 'delivered' || currentOrder.status === 'cancelled'}
                  onClick={() => setAutoPlay(!autoPlay)}
                  className={`p-2 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    autoPlay
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                      : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-300'
                  }`}
                >
                  {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{autoPlay ? `Auto (${countdown}s)` : 'Auto-Play'}</span>
                </button>
              </div>

              {/* Direct Stage Jump */}
              <div className="grid grid-cols-5 gap-1 pt-1">
                {stages.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      onSetStatus(st);
                    }}
                    className={`py-1 text-[10px] font-bold uppercase rounded-lg transition text-center cursor-pointer ${
                      currentOrder.status === st
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
                    }`}
                  >
                    {st.slice(0, 3)}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  onResetOrder();
                }}
                className="w-full py-1.5 text-[11px] font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to Original State</span>
              </button>
            </div>
          )}

          {/* Section 3: Test Error Scenarios */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              3. Evaluate Error Handling
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => onTriggerError('404')}
                className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-[11px] font-medium transition cursor-pointer text-center"
              >
                404 Not Found
              </button>
              <button
                type="button"
                onClick={() => onTriggerError('403')}
                className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-[11px] font-medium transition cursor-pointer text-center"
              >
                403 Mismatch
              </button>
              <button
                type="button"
                onClick={() => onTriggerError('500')}
                className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-[11px] font-medium transition cursor-pointer text-center"
              >
                500 Error
              </button>
            </div>
          </div>

          {/* Section 4: Create Custom Order */}
          <div className="pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenCreateOrder();
              }}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-brand-400 hover:text-brand-300 text-xs font-bold transition flex items-center justify-center gap-1.5 border border-slate-700 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Create New Order With Custom Data</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
