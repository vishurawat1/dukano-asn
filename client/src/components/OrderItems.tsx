import React from 'react';
import { ShoppingBag, Tag, CreditCard, ShieldCheck } from 'lucide-react';
import { OrderItem, PricingDetails, PaymentDetails } from '../types';

interface OrderItemsProps {
  items: OrderItem[];
  pricing: PricingDetails;
  payment: PaymentDetails;
}

export const OrderItems: React.FC<OrderItemsProps> = ({ items, pricing, payment }) => {
  const formatCurrency = (amount: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Ordered Items
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'} in this package
            </span>
          </div>
        </div>
      </div>

      {/* Item List */}
      <div className="divide-y divide-slate-100">
        {items.map((item) => (
          <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
            {/* Image */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
              <img
                src={item.imageUrl}
                alt={item.name}
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1544816155-12df9643f363?w=200&auto=format&fit=crop&q=60';
                }}
              />
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 truncate">
                    {item.name}
                  </h4>
                  {item.variant && (
                    <p className="text-xs text-slate-500 mt-0.5">{item.variant}</p>
                  )}
                  <span className="inline-block mt-1 font-mono text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                    SKU: {item.sku}
                  </span>
                </div>

                <div className="text-right sm:text-right mt-1 sm:mt-0">
                  <div className="font-extrabold text-sm text-slate-900">
                    {formatCurrency(item.totalPrice, pricing.currency)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {item.quantity} × {formatCurrency(item.unitPrice, pricing.currency)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pricing Breakdown */}
      <div className="pt-6 border-t border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600">
          <span>Subtotal</span>
          <span className="font-medium text-slate-900">
            {formatCurrency(pricing.subtotal, pricing.currency)}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600">
          <span>Shipping & Handling</span>
          <span>
            {pricing.shipping === 0 ? (
              <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-xs">
                Free Express Shipping
              </span>
            ) : (
              <span className="font-medium text-slate-900">
                {formatCurrency(pricing.shipping, pricing.currency)}
              </span>
            )}
          </span>
        </div>

        {pricing.discount > 0 && (
          <div className="flex items-center justify-between text-xs sm:text-sm text-emerald-700">
            <span className="flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              <span>Discount {pricing.discountCode && `(${pricing.discountCode})`}</span>
            </span>
            <span className="font-semibold">
              -{formatCurrency(pricing.discount, pricing.currency)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600">
          <span>Estimated Sales Tax</span>
          <span className="font-medium text-slate-900">
            {formatCurrency(pricing.tax, pricing.currency)}
          </span>
        </div>

        {/* Total Row */}
        <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between">
          <div>
            <span className="text-sm sm:text-base font-extrabold text-slate-900">
              Total Amount
            </span>
            <span className="block text-[11px] text-slate-400">
              Includes applicable taxes & fees
            </span>
          </div>
          <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {formatCurrency(pricing.total, pricing.currency)}
          </span>
        </div>
      </div>

      {/* Payment Details Pill */}
      <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-slate-500" />
          <span>Payment: <strong className="text-slate-900 font-semibold">{payment.method}</strong></span>
        </div>
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="text-emerald-700 font-semibold">{payment.status}</span>
        </div>
      </div>
    </div>
  );
};
