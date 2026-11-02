import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  FastForward, 
  RotateCcw, 
  Radio, 
  Sliders, 
  ChevronUp, 
  ChevronDown,
  Check,
  AlertCircle
} from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface SimulationHubProps {
  order: Order;
  onAdvance: () => Promise<void>;
  onSetStatus: (status: OrderStatus) => Promise<void>;
  onReset: () => Promise<void>;
  isAdvancing: boolean;
}

export const SimulationHub: React.FC<SimulationHubProps> = ({
  order,
  onAdvance,
  onSetStatus,
  onReset,
  isAdvancing,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [autoPlay, setAutoPlay] = useState(false);
  const [countdown, setCountdown] = useState(5);

  // Auto-play timer effect
  useEffect(() => {
    let interval: any = null;

    if (autoPlay && order.status !== 'delivered' && order.status !== 'cancelled') {
      interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            onAdvance();
            return 5;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setCountdown(5);
      if (order.status === 'delivered' || order.status === 'cancelled') {
        setAutoPlay(false);
      }
    }

    return () => clearInterval(interval);
  }, [autoPlay, order.status, onAdvance]);

  const stages: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'dispatched', 'delivered'];
  const currentIndex = stages.indexOf(order.status);
  const isFinal = order.status === 'delivered' || order.status === 'cancelled';

  return (
    <div className="w-full bg-slate-900 text-white rounded-3xl shadow-2xl border border-slate-800 overflow-hidden transition-all no-print animate-fadeIn">
      {/* Top Banner Bar */}
      <div className="px-5 py-3.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-brand-500/20 border border-brand-500/40 flex items-center justify-center text-brand-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Live Simulation & Testing Engine
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <Radio className="w-2.5 h-2.5 animate-pulse text-emerald-400" />
                <span>Live SSE Sync</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Interact with real-time state changes, timeline progression, and courier driver tracking.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
        >
          <span>{isExpanded ? 'Collapse' : 'Expand Controls'}</span>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Expanded Controls */}
      {isExpanded && (
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Quick Advance Button */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isAdvancing || isFinal}
                onClick={() => onAdvance()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs bg-brand-500 hover:bg-brand-400 active:scale-95 text-slate-950 transition-all shadow-md shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <FastForward className="w-4 h-4" />
                <span>{isFinal ? 'Completed' : 'Advance Next Milestone ➔'}</span>
              </button>

              {/* Auto-Play Toggle */}
              <button
                type="button"
                disabled={isFinal}
                onClick={() => setAutoPlay(!autoPlay)}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-semibold text-xs border transition cursor-pointer ${
                  autoPlay
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>
                  {autoPlay ? `Auto-Advancing (${countdown}s)` : 'Auto-Play Progress'}
                </span>
              </button>

              {/* Reset Button */}
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  onReset();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700/60 transition cursor-pointer"
                title="Reset order back to initial demo data"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo</span>
              </button>
            </div>

            {/* Current Stage Indicator */}
            <div className="text-right text-xs">
              <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                Current Stage
              </span>
              <span className="font-mono font-bold text-brand-400 uppercase">
                {order.status}
              </span>
            </div>
          </div>

          {/* Direct Stage Jump Switcher */}
          <div className="pt-3 border-t border-slate-800/80">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Jump Directly to Any Stage:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {stages.map((st, idx) => {
                const isActive = order.status === st;
                const isPassed = currentIndex > idx;

                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      onSetStatus(st);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold capitalize transition flex items-center justify-between cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-400/30'
                        : isPassed
                        ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50 hover:bg-emerald-900/40'
                        : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <span>{st}</span>
                    {isActive ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    ) : isPassed ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {order.status === 'cancelled' && (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-950/40 border border-rose-900/50 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>This order is cancelled. Click &ldquo;Reset Demo&rdquo; to restore it.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
