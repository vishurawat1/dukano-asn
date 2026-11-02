import React from 'react';
import { Truck, MapPin, ExternalLink, Calendar, Mail, Phone } from 'lucide-react';
import { DeliveryInfo, CustomerDetails } from '../types';

interface DeliveryCardProps {
  delivery: DeliveryInfo;
  customer: CustomerDetails;
  notes?: string;
}

export const DeliveryCard: React.FC<DeliveryCardProps> = ({ delivery, customer, notes }) => {
  const formatDeliveryDate = (dateStr?: string) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Carrier & Tracking Banner */}
      <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-600">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Courier Partner
            </span>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
              {delivery.carrier}
            </h3>
          </div>
        </div>

        {delivery.trackingNumber && (
          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
              Tracking Number
            </span>
            {delivery.trackingUrl ? (
              <a
                href={delivery.trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono font-bold text-xs text-blue-600 hover:text-blue-800 hover:underline"
              >
                <span>{delivery.trackingNumber}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ) : (
              <span className="font-mono font-bold text-xs text-slate-800">
                {delivery.trackingNumber}
              </span>
            )}
          </div>
        )}
      </div>

      {/* ETA or Actual Delivery Date */}
      <div className="bg-gradient-to-br from-slate-50 to-blue-50/40 p-4 rounded-2xl border border-slate-200/80">
        <div className="flex items-center gap-2 mb-1">
          <Calendar className="w-4 h-4 text-blue-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
            {delivery.actualDelivery ? 'Delivered On' : 'Estimated Delivery'}
          </span>
        </div>
        <p className="text-sm sm:text-base font-extrabold text-slate-900">
          {delivery.actualDelivery
            ? formatDeliveryDate(delivery.actualDelivery)
            : formatDeliveryDate(delivery.estimatedDelivery) || '3-5 Business Days'}
        </p>
        <p className="text-xs text-slate-500 mt-0.5 font-medium">
          Via {delivery.shippingMethod}
        </p>
      </div>

      {/* Shipping Address */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-slate-400" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Delivery Destination
          </h4>
        </div>
        <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/60 text-xs text-slate-600 leading-relaxed space-y-1">
          <p className="font-bold text-slate-900 text-sm">{customer.address.name || customer.name}</p>
          <p>{customer.address.street}</p>
          <p>
            {customer.address.city}, {customer.address.state} {customer.address.postalCode}
          </p>
          <p className="font-medium text-slate-500">{customer.address.country}</p>
        </div>
      </div>

      {/* Verified Contact Details */}
      <div className="pt-2 border-t border-slate-100 flex flex-col gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <Mail className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-mono">{customer.email}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-mono">{customer.phone}</span>
        </div>
      </div>

      {/* Delivery Notes */}
      {notes && (
        <div className="bg-amber-50/70 p-3.5 rounded-xl border border-amber-200/60 text-xs text-amber-900">
          <span className="font-bold text-amber-950 block mb-0.5">Delivery Notes:</span>
          {notes}
        </div>
      )}
    </div>
  );
};
