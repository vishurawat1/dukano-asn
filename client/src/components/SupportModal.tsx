import React from 'react';
import { X, Phone, HelpCircle, Shield, FileQuestion } from 'lucide-react';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div 
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 relative"
        role="dialog"
        aria-modal="true"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-600">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Customer Support & FAQ</h3>
            <p className="text-xs text-slate-500">Frequently asked questions about shipments and delivery</p>
          </div>
        </div>

        {/* FAQ items */}
        <div className="space-y-3 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5 mb-1 text-xs">
              <FileQuestion className="w-3.5 h-3.5 text-brand-600" />
              Where do I find my Order Number?
            </h4>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Your order number was sent in your checkout confirmation email and SMS receipt. It follows the standard format <code className="font-mono font-bold text-slate-900 bg-slate-200/70 px-1 py-0.5 rounded">ORD-XXXX-XXX</code>.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5 mb-1 text-xs">
              <Shield className="w-3.5 h-3.5 text-brand-600" />
              Why do I need to verify my Email or Phone Number?
            </h4>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              To protect customer privacy and prevent unauthorized parties from accessing personal delivery addresses, shipment details are only displayed after matching your checkout credentials.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5 mb-1 text-xs">
              <Phone className="w-3.5 h-3.5 text-brand-600" />
              Can I change my delivery address or instructions?
            </h4>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              You can add or update special courier instructions (gate codes, porch placement) directly on the tracking page before the package is marked Out for Delivery.
            </p>
          </div>
        </div>

        {/* Contact info */}
        <div className="pt-2 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-medium text-slate-700">Support Hours: 24/7 Live Concierge</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold transition cursor-pointer text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
