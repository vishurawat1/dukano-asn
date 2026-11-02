import React, { useState } from 'react';
import { MapPin, Phone, MessageSquare, Star, Navigation, CheckCircle } from 'lucide-react';
import { DeliveryInfo, OrderStatus } from '../types';

interface CourierLiveMapProps {
  delivery: DeliveryInfo;
  status: OrderStatus;
  destinationAddress: string;
}

export const CourierLiveMap: React.FC<CourierLiveMapProps> = ({
  delivery,
  status,
  destinationAddress,
}) => {
  const [showCallModal, setShowCallModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [messageSent, setMessageSent] = useState(false);

  const driver = delivery.driver || {
    name: 'Michael Torres',
    phone: '+1 (555) 349-2104',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    vehicle: 'Mercedes Sprinter Van (White)',
    plate: 'NY-K8920',
    rating: 4.96,
    stopsAway: 3,
    currentLocationName: 'Midtown Manhattan Transit Corridor',
  };

  const isDelivered = status === 'delivered';
  const stops = isDelivered ? 0 : (driver.stopsAway ?? 3);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    setMessageSent(true);
    setTimeout(() => {
      setMessageSent(false);
      setMessageText('');
      setShowMessageModal(false);
    }, 1800);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-blue-600">
            <Navigation className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-slate-900">
                Live Courier Navigation & Route
              </h3>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                GPS Live
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {isDelivered
                ? 'Delivery completed at your front door.'
                : `Courier vehicle currently in transit • ${stops} ${stops === 1 ? 'stop' : 'stops'} away`}
            </p>
          </div>
        </div>

        {/* ETA Badge */}
        <div className="self-start sm:self-auto bg-blue-50/80 px-3.5 py-1.5 rounded-xl border border-blue-200 text-right">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">
            {isDelivered ? 'Status' : 'Live ETA'}
          </span>
          <span className="font-extrabold text-xs text-blue-900">
            {isDelivered ? 'Delivered' : '~14 mins away'}
          </span>
        </div>
      </div>

      {/* Interactive SVG Delivery Route Map */}
      <div className="relative w-full h-52 sm:h-64 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-inner flex items-center justify-center">
        {/* Background stylized grid */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(#38bdf8 1px, transparent 1px), radial-gradient(#38bdf8 1px, #0f172a 1px)',
            backgroundSize: '24px 24px',
            backgroundPosition: '0 0, 12px 12px',
          }}
        />

        {/* Dynamic Road Path SVG */}
        <svg className="w-full h-full absolute inset-0 p-6 pointer-events-none" viewBox="0 0 500 220" preserveAspectRatio="none">
          {/* Street route path */}
          <path
            d="M 60 160 Q 150 40 250 120 T 440 60"
            fill="none"
            stroke="#334155"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 60 160 Q 150 40 250 120 T 440 60"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="4"
            strokeDasharray="6 6"
            strokeLinecap="round"
            className="animate-pulse"
          />

          {/* Origin: Warehouse Node */}
          <circle cx="60" cy="160" r="10" fill="#1e293b" stroke="#64748b" strokeWidth="3" />
          <text x="60" y="190" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold">Warehouse</text>

          {/* Destination: Customer Node */}
          <circle cx="440" cy="60" r="10" fill="#059669" stroke="#34d399" strokeWidth="3" />
          <text x="440" y="90" fill="#6ee7b7" fontSize="10" textAnchor="middle" fontWeight="bold">Destination</text>

          {/* Active Courier Vehicle Marker along route */}
          <g transform={isDelivered ? "translate(440, 60)" : "translate(260, 115)"}>
            <circle cx="0" cy="0" r="18" fill="#0284c7" opacity="0.4" className="animate-ping" />
            <circle cx="0" cy="0" r="12" fill="#0284c7" stroke="#ffffff" strokeWidth="2.5" />
          </g>
        </svg>

        {/* Floating map tags */}
        <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur px-3 py-1.5 rounded-xl border border-slate-700/80 text-[11px] text-slate-300 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Active Route: {driver.currentLocationName || 'Manhattan Transit Route NY-12'}</span>
        </div>

        <div className="absolute bottom-3 right-3 bg-slate-900/90 backdrop-blur px-3 py-1.5 rounded-xl border border-slate-700/80 text-[11px] text-slate-300 flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-emerald-400" />
          <span className="truncate max-w-[160px] sm:max-w-none">{destinationAddress}</span>
        </div>
      </div>

      {/* Courier Driver Details & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <img
              src={driver.photoUrl}
              alt={driver.name}
              className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
            />
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-[8px] text-white">
              ✓
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-slate-900">{driver.name}</h4>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {driver.rating}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {driver.vehicle} • <span className="font-mono font-medium text-slate-700">{driver.plate}</span>
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCallModal(true)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 shadow-sm transition cursor-pointer"
          >
            <Phone className="w-3.5 h-3.5 text-slate-500" />
            <span>Call Driver</span>
          </button>
          <button
            type="button"
            onClick={() => setShowMessageModal(true)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Message</span>
          </button>
        </div>
      </div>

      {/* Simulated Call Modal */}
      {showCallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center space-y-4 border border-slate-200 shadow-2xl">
            <div className="w-16 h-16 rounded-full mx-auto overflow-hidden border-2 border-brand-500">
              <img src={driver.photoUrl} alt={driver.name} className="w-full h-full object-cover" />
            </div>
            <div>
              <h4 className="font-bold text-base text-slate-900">{driver.name}</h4>
              <p className="text-xs text-slate-500 font-mono mt-1">{driver.phone}</p>
            </div>
            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
              📞 Connecting demo encrypted call to courier van...
            </p>
            <button
              type="button"
              onClick={() => setShowCallModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-semibold text-xs cursor-pointer hover:bg-slate-800 transition"
            >
              End Call
            </button>
          </div>
        </div>
      )}

      {/* Simulated SMS Modal */}
      {showMessageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h4 className="font-bold text-sm text-slate-900">Message Courier</h4>
              <button
                type="button"
                onClick={() => setShowMessageModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            </div>

            {messageSent ? (
              <div className="py-6 text-center space-y-2 text-emerald-600">
                <CheckCircle className="w-8 h-8 mx-auto" />
                <p className="text-xs font-bold">Message Delivered to Courier Van</p>
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="space-y-3">
                <textarea
                  rows={3}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="e.g. Ring code #402, or leave by apartment door."
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs cursor-pointer transition shadow-sm"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
