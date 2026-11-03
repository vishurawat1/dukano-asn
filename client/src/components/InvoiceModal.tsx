import React from 'react';
import { X, Printer, Package, CheckCircle2 } from 'lucide-react';
import { Order } from '../types';

interface InvoiceModalProps {
  isOpen: boolean;
  order: Order | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ isOpen, order, onClose }) => {
  if (!isOpen || !order) return null;

  const formatCurrency = (amt: number, curr = 'USD') =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: curr }).format(amt);

  const formattedDate = new Date(order.orderDate).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 sm:p-10 space-y-6 relative max-h-[92vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
      >
        {/* Top Controls (hidden in print) */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 no-print">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Official Commercial Tax Invoice
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Document */}
        <div className="space-y-6 print:p-0">
          {/* Header Row */}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                  <Package className="w-4 h-4" />
                </div>
                <span className="text-xl font-extrabold text-slate-900 tracking-tight">Dukanoo</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Dukanoo Retail International Inc.</p>
              <p className="text-xs text-slate-400">Tax ID: US-EIN-94-2819021</p>
            </div>

            <div className="text-right">
              <span className="font-mono text-xs font-bold text-slate-400 uppercase block">INVOICE</span>
              <span className="font-mono font-extrabold text-base text-slate-900">
                INV-{order.orderNumber}
              </span>
              <p className="text-xs text-slate-500 mt-1">Date: {formattedDate}</p>
              <div className="inline-flex items-center gap-1 mt-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>Payment {order.payment.status}</span>
              </div>
            </div>
          </div>

          {/* Billing & Shipping Columns */}
          <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-100 text-xs text-slate-600">
            <div>
              <span className="font-bold text-slate-900 uppercase tracking-wider text-[10px] block mb-1">
                Billed & Shipped To
              </span>
              <p className="font-semibold text-slate-900">{order.customer.name}</p>
              <p>{order.customer.address.street}</p>
              <p>
                {order.customer.address.city}, {order.customer.address.state} {order.customer.address.postalCode}
              </p>
              <p>{order.customer.address.country}</p>
              <p className="text-slate-400 font-mono mt-1">{order.customer.email}</p>
            </div>

            <div>
              <span className="font-bold text-slate-900 uppercase tracking-wider text-[10px] block mb-1">
                Payment & Fulfillment
              </span>
              <p><strong className="text-slate-900">Method:</strong> {order.payment.method}</p>
              <p><strong className="text-slate-900">Carrier:</strong> {order.delivery.carrier}</p>
              <p><strong className="text-slate-900">Service:</strong> {order.delivery.shippingMethod}</p>
              {order.delivery.trackingNumber && (
                <p><strong className="text-slate-900">Tracking:</strong> {order.delivery.trackingNumber}</p>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Item & Description</th>
                  <th className="py-3 px-4 text-center">Qty</th>
                  <th className="py-3 px-4 text-right">Unit Price</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      {item.variant && <p className="text-[11px] text-slate-400">{item.variant}</p>}
                      <p className="font-mono text-[10px] text-slate-400">SKU: {item.sku}</p>
                    </td>
                    <td className="py-3 px-4 text-center font-semibold">{item.quantity}</td>
                    <td className="py-3 px-4 text-right">{formatCurrency(item.unitPrice, order.pricing.currency)}</td>
                    <td className="py-3 px-4 text-right font-bold">{formatCurrency(item.totalPrice, order.pricing.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total Breakdown */}
          <div className="space-y-2 text-xs text-slate-600 max-w-xs ml-auto">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">{formatCurrency(order.pricing.subtotal, order.pricing.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping & Handling</span>
              <span>{order.pricing.shipping === 0 ? 'Free' : formatCurrency(order.pricing.shipping, order.pricing.currency)}</span>
            </div>
            {order.pricing.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({order.pricing.discountCode || 'Promo'})</span>
                <span>-{formatCurrency(order.pricing.discount, order.pricing.currency)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Estimated Sales Tax</span>
              <span>{formatCurrency(order.pricing.tax, order.pricing.currency)}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-200">
              <span>Total Paid</span>
              <span>{formatCurrency(order.pricing.total, order.pricing.currency)}</span>
            </div>
          </div>

          {/* Legal / Policy Footer */}
          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 text-center space-y-1">
            <p>Thank you for shopping with Dukanoo. Items in original condition may be returned within 30 days of delivery.</p>
            <p className="font-mono text-[10px]">Transaction ID: {order.payment.transactionId} • Generated via Dukanoo Core Billing</p>
          </div>
        </div>
      </div>
    </div>
  );
};
