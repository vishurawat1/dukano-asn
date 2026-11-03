import React, { useState } from 'react';
import { X, Loader2, Sparkles, ShoppingBag } from 'lucide-react';
import { CreateOrderPayload, Order, OrderStatus } from '../types';

interface CreateOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderCreated: (order: Order) => void;
  onCreateOrderApi: (payload: CreateOrderPayload) => Promise<Order>;
}

interface CatalogProduct {
  name: string;
  price: number;
  imageUrl: string;
  variant: string;
}

const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    name: 'Sony WH-1000XM5 Wireless Headphones',
    price: 399.99,
    imageUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=300&auto=format&fit=crop&q=80',
    variant: 'Midnight Black / ANC Pro',
  },
  {
    name: 'Apple Watch Ultra 2 (Titanium)',
    price: 799.0,
    imageUrl: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=300&auto=format&fit=crop&q=80',
    variant: '49mm / Orange Ocean Band',
  },
  {
    name: 'Keychron Q3 Pro Special Edition Keyboard',
    price: 214.0,
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=300&auto=format&fit=crop&q=80',
    variant: 'RGB / Banana Mechanical Switches',
  },
  {
    name: 'Patagonia Black Hole Duffel 55L',
    price: 169.0,
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300&auto=format&fit=crop&q=80',
    variant: 'Matte Basin Green / Weather-Resistant',
  },
];

export const CreateOrderModal: React.FC<CreateOrderModalProps> = ({
  isOpen,
  onClose,
  onOrderCreated,
  onCreateOrderApi,
}) => {
  const [selectedProductIndex, setSelectedProductIndex] = useState<number>(0);
  const [isCustomProduct, setIsCustomProduct] = useState(false);
  const [customName, setCustomName] = useState('Dukanoo Artisan Leather Backpack');
  const [customPrice, setCustomPrice] = useState('189.00');

  const [customerName, setCustomerName] = useState('Alex Mercer');
  const [customerEmail, setCustomerEmail] = useState('alex.mercer@example.com');
  const [customerPhone, setCustomerPhone] = useState('+1 (555) 777-8899');
  const [street, setStreet] = useState('100 Innovation Way, Suite 400');
  const [city, setCity] = useState('Austin');
  const [state, setState] = useState('TX');
  const [postalCode, setPostalCode] = useState('78701');
  const [initialStatus, setInitialStatus] = useState<OrderStatus>('pending');
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express' | 'sameday'>('express');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const currentItem = isCustomProduct
    ? {
        name: customName.trim() || 'Custom Artisan Product',
        price: parseFloat(customPrice) || 99.0,
        imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop&q=80',
        variant: 'Custom Edition',
      }
    : CATALOG_PRODUCTS[selectedProductIndex];

  const subtotal = currentItem.price;
  const shippingCost = shippingMethod === 'standard' ? 0 : shippingMethod === 'express' ? 12.5 : 19.99;
  const tax = +(subtotal * 0.0825).toFixed(2);
  const total = +(subtotal + shippingCost + tax).toFixed(2);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const payload: CreateOrderPayload = {
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        street: street.trim(),
        city: city.trim(),
        state: state.trim(),
        postalCode: postalCode.trim(),
        initialStatus,
        carrier: shippingMethod === 'sameday' ? 'Dukanoo Flash Courier' : 'FedEx Express',
        items: [
          {
            name: currentItem.name,
            quantity: 1,
            unitPrice: currentItem.price,
            imageUrl: currentItem.imageUrl,
            variant: currentItem.variant,
          },
        ],
      };

      const newOrder = await onCreateOrderApi(payload);
      onOrderCreated(newOrder);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to place order');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-xl w-full space-y-5 border border-slate-200 shadow-2xl relative max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-600">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-900">Place New Order</h3>
            <p className="text-xs text-slate-500">
              Generate an authentic customer order with live carrier tracking and real-time lifecycle progression
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Catalog Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Select Product to Purchase
              </label>
              <button
                type="button"
                onClick={() => setIsCustomProduct(!isCustomProduct)}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
              >
                {isCustomProduct ? 'Choose from Catalog' : '+ Custom Product'}
              </button>
            </div>

            {!isCustomProduct ? (
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                {CATALOG_PRODUCTS.map((prod, idx) => (
                  <button
                    key={prod.name}
                    type="button"
                    onClick={() => setSelectedProductIndex(idx)}
                    className={`text-left p-2.5 rounded-xl border transition flex items-center gap-2.5 cursor-pointer ${
                      selectedProductIndex === idx
                        ? 'bg-brand-50/50 border-brand-500 ring-1 ring-brand-500 text-slate-900'
                        : 'bg-white border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-100 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="font-semibold text-xs truncate block text-slate-900">
                        {prod.name}
                      </span>
                      <span className="font-mono text-[11px] text-brand-700 font-bold block">
                        ${prod.price.toFixed(2)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Product Name"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
                <div>
                  <input
                    type="number"
                    step="0.01"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    placeholder="Price ($)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Customer Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100">
            <div>
              <label htmlFor="customerName" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Recipient Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="customerName"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label htmlFor="customerEmail" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <input
                id="customerEmail"
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="customerPhone" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <input
                id="customerPhone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label htmlFor="street" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Street Address <span className="text-rose-500">*</span>
              </label>
              <input
                id="street"
                type="text"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="city" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                City
              </label>
              <input
                id="city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="state" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                State
              </label>
              <input
                id="state"
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="postalCode" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Postal Code
              </label>
              <input
                id="postalCode"
                type="text"
                required
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900"
              />
            </div>
          </div>

          {/* Shipping Speed Selector */}
          <div className="space-y-1.5 pt-1 border-t border-slate-100">
            <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              Shipping & Delivery Speed
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'standard', label: 'Ground (Free)', time: '3-5 days' },
                { id: 'express', label: 'Express Air ($12.50)', time: 'Next-day' },
                { id: 'sameday', label: 'Flash Delivery ($19.99)', time: 'Under 4 hrs' },
              ].map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setShippingMethod(method.id as any)}
                  className={`p-2 rounded-xl border text-left cursor-pointer transition ${
                    shippingMethod === method.id
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-bold text-[11px] block">{method.label}</span>
                  <span className={`text-[10px] block ${shippingMethod === method.id ? 'text-slate-300' : 'text-slate-400'}`}>
                    {method.time}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Initial Status Stage Selector */}
          <div className="space-y-1.5">
            <label htmlFor="initialStatus" className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              Starting Milestone
            </label>
            <select
              id="initialStatus"
              value={initialStatus}
              onChange={(e) => setInitialStatus(e.target.value as OrderStatus)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white"
            >
              <option value="pending">Pending (Order Just Placed)</option>
              <option value="confirmed">Confirmed (Payment Verified)</option>
              <option value="preparing">Preparing (Packing at Warehouse)</option>
              <option value="dispatched">Dispatched (Out for Delivery)</option>
              <option value="delivered">Delivered (Completed)</option>
            </select>
          </div>

          {/* Financial Calculation Breakdown */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1 font-mono">
            <div className="flex justify-between text-slate-500 text-[11px]">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-500 text-[11px]">
              <span>Shipping ({shippingMethod})</span>
              <span>${shippingCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-500 text-[11px]">
              <span>Estimated Tax (8.25%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200 text-xs">
              <span>Order Total</span>
              <span className="text-brand-700">${total.toFixed(2)} USD</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing Order & Registering Tracking...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Place Order & Track Instantly (${total.toFixed(2)})</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
