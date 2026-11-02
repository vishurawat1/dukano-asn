import React from 'react';
import { X, MessageSquare, Phone, HelpCircle, Shield, FileQuestion } from 'lucide-react';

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
            <p className="text-xs text-slate-500">Need help tracking or changing your order?</p>
          </div>
        </div>

        {/* FAQ items */}
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 mb-1">
              <FileQuestion className="w-3.5 h-3.5 text-brand-600" />
              Where do I find my Demo Order ID?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Your order confirmation email or SMS includes your Order ID, typically formatted like <code className="font-mono font-bold text-brand-700">ORD-XXXX-XXX</code>. You can also pick any of the demo orders on the lookup screen.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 mb-1">
              <Shield className="w-3.5 h-3.5 text-brand-600" />
              Why do I need to enter an Email or Phone?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              To safeguard customer privacy and protect shipping addresses from unauthorized access, we verify either your email or phone number before displaying order information.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 mb-1">
              <Phone className="w-3.5 h-3.5 text-brand-600" />
              How do I modify or cancel my order?
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Orders in <span className="font-semibold text-slate-800">Pending</span> or <span className="font-semibold text-slate-800">Confirmed</span> status can be updated by contacting support at support@dukanoo.example.com.
            </p>
          </div>
        </div>

        {/* Contact info */}
        <div className="pt-2 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-slate-400" />
            <span>24/7 Demo Support</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
