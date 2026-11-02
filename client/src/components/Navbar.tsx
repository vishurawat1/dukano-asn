import React from 'react';
import { Package, ShieldCheck, HelpCircle, RefreshCw, PlusCircle } from 'lucide-react';

interface NavbarProps {
  onReset: () => void;
  onOpenHelp: () => void;
  onOpenCreateModal: () => void;
  hasActiveOrder: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onReset,
  onOpenHelp,
  onOpenCreateModal,
  hasActiveOrder,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div 
          onClick={onReset}
          className="flex items-center gap-2.5 cursor-pointer group transition-transform active:scale-95"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:shadow-brand-500/30 transition-shadow">
            <Package className="w-5 h-5 transition-transform group-hover:rotate-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-slate-900">
                Dukanoo
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Track
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">Customer Order Tracking</p>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-slate-950 transition cursor-pointer shadow-sm shadow-brand-500/20"
          >
            <PlusCircle className="w-3.5 h-3.5 text-slate-950" />
            <span>+ Create Custom Order</span>
          </button>

          <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100/80 px-2.5 py-1.5 rounded-lg border border-slate-200/60">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Secure 256-bit Verification</span>
          </div>

          {hasActiveOrder && (
            <button
              onClick={onReset}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              title="Look up a different order"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Lookup</span>
            </button>
          )}

          <button
            onClick={onOpenHelp}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
          >
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span className="hidden sm:inline">Need Help?</span>
          </button>
        </div>
      </div>
    </header>
  );
};
