import React, { useState } from 'react';
import { X, RotateCcw, AlertCircle, CheckCircle2, ArrowRight, Printer, QrCode } from 'lucide-react';
import { Order } from '../types';

interface ReturnModalProps {
  isOpen: boolean;
  order: Order;
  onClose: () => void;
  onRequestReturn: (reason: string, items: string[]) => Promise<void>;
}

export const ReturnModal: React.FC<ReturnModalProps> = ({
  isOpen,
  order,
  onClose,
  onRequestReturn,
}) => {
  const [selectedItems, setSelectedItems] = useState<string[]>(order.items.map((i) => i.name));
  const [reason, setReason] = useState('Wrong size, color, or variant received');
  const [comments, setComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [rmaCode, setRmaCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const reasons = [
    'Wrong size, color, or variant received',
    'Item defective or does not function as expected',
    'Item arrived damaged or packaging crushed',
    'Arrived later than promised delivery date',
    'No longer needed / Changed mind',
  ];

  const handleToggleItem = (itemName: string) => {
    setSelectedItems((prev) =>
      prev.includes(itemName) ? prev.filter((i) => i !== itemName) : [...prev, itemName]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      setErrorMsg('Please select at least one item to return.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const fullReason = comments.trim() ? `${reason} - ${comments.trim()}` : reason;
      await onRequestReturn(fullReason, selectedItems);
      const generatedRma = `RMA-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
      setRmaCode(generatedRma);
      setIsSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit return request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 border border-slate-200 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {!isSuccess ? (
          <>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Return or Replace Items</h3>
                <p className="text-xs text-slate-500">Order #{order.id} • 30-Day Hassle-Free Returns</p>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Select items to return */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Select items to return:
                </label>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {order.items.map((item) => {
                    const isChecked = selectedItems.includes(item.name);
                    return (
                      <label
                        key={item.id}
                        className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition ${
                          isChecked
                            ? 'bg-amber-50/50 border-amber-300 text-slate-900'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleItem(item.name)}
                            className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-4 h-4"
                          />
                          <div>
                            <span className="font-semibold block">{item.name}</span>
                            <span className="text-[11px] text-slate-400">Qty: {item.quantity}</span>
                          </div>
                        </div>
                        <span className="font-mono font-medium">${item.totalPrice.toFixed(2)}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Reason Selector */}
              <div className="space-y-1.5">
                <label htmlFor="returnReason" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Reason for return:
                </label>
                <select
                  id="returnReason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                >
                  {reasons.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              {/* Additional comments */}
              <div className="space-y-1.5">
                <label htmlFor="returnComments" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Additional Details (Optional):
                </label>
                <textarea
                  id="returnComments"
                  rows={2}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Provide any additional details or photos that can help us process your return..."
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                <span className="font-bold text-slate-800">Return Policy & Refund Method:</span>
                <p className="text-[11px] text-slate-500">
                  A prepaid digital shipping label will be generated immediately. Full refund of eligible items
                  will be credited to original payment method ({order.payment.method}) upon dropoff scan.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || selectedItems.length === 0}
                className="w-full h-11 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-[0.99] text-white font-semibold text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Generating Return Authorization...</span>
                ) : (
                  <>
                    <span>Confirm & Generate Prepaid Return Label</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center space-y-5 py-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Return Authorized</h3>
              <p className="text-xs text-slate-500 mt-1">
                Your Return Merchandise Authorization (RMA) has been issued.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Prepaid Return RMA Code
              </div>
              <div className="font-mono font-extrabold text-lg text-slate-900 tracking-wider">
                {order.delivery.returnRequest?.rmaNumber || rmaCode}
              </div>

              <div className="w-24 h-24 mx-auto bg-white border border-slate-300 rounded-xl p-2 flex flex-col items-center justify-center">
                <QrCode className="w-16 h-16 text-slate-800" />
                <span className="text-[8px] font-mono text-slate-500 mt-1">SCAN AT DROPOFF</span>
              </div>

              <p className="text-[11px] text-slate-600">
                Show this barcode or print the label at any FedEx, UPS, or Dukanoo parcel dropoff location. No box or label printer required.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Return Slip</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
