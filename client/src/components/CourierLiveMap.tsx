import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Phone,
  MessageSquare,
  Star,
  Navigation,
  Truck,
  Volume2,
  Send,
  Zap,
} from 'lucide-react';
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
  const [callDuration, setCallDuration] = useState(0);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'driver'; text: string; time: string }>>([
    {
      sender: 'driver',
      text: 'Hello! I am on my way with your Dukanoo order.',
      time: '10 mins ago',
    },
  ]);
  const [isTypingReply, setIsTypingReply] = useState(false);

  // Dynamic route telemetry progression
  const [progress, setProgress] = useState(0.48);
  const [speed, setSpeed] = useState(28);

  const driver = delivery.driver || {
    name: 'Michael Torres',
    phone: '+1 (555) 349-2104',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    vehicle: 'Mercedes Sprinter Van (Electric Fleet)',
    plate: 'NY-K8920',
    rating: 4.96,
    stopsAway: 2,
    currentLocationName: '5th Ave & 28th St Transit Route',
  };

  const isDelivered = status === 'delivered';
  const stops = isDelivered ? 0 : (driver.stopsAway ?? 2);

  // Dynamic GPS telemetry simulation loop
  useEffect(() => {
    if (isDelivered) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 0.015;
        return next > 0.85 ? 0.35 : next;
      });
      setSpeed(Math.floor(25 + Math.random() * 8));
    }, 2800);

    return () => clearInterval(interval);
  }, [isDelivered]);

  // Call timer simulation
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (showCallModal) {
      timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(timer);
  }, [showCallModal]);

  // Compute position along spline for visual vehicle marker
  // Curve from (60, 160) through (250, 120) to (440, 60)
  const getMarkerCoords = (t: number) => {
    if (isDelivered) return { x: 440, y: 60 };
    // Smooth quadratic interpolation
    const x = 60 + t * (440 - 60);
    // Road wave
    const y = 160 - Math.sin(t * Math.PI) * 85;
    return { x, y };
  };

  const coords = getMarkerCoords(progress);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    const userMsg = messageText.trim();
    const nowTime = 'Just now';
    setChatHistory((prev) => [...prev, { sender: 'user', text: userMsg, time: nowTime }]);
    setMessageText('');

    // Simulate driver automated reply after 1.5 seconds
    setIsTypingReply(true);
    setTimeout(() => {
      setIsTypingReply(false);
      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'driver',
          text: `Got your note! I'll make sure to follow your instructions upon arrival.`,
          time: 'Just now',
        },
      ]);
    }, 1800);
  };

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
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
                Live Courier Navigation & Telemetry
              </h3>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping" />
                GPS Live
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {isDelivered
                ? 'Delivery successfully completed at customer address.'
                : `Live carrier vehicle telemetry active • ${stops} ${stops === 1 ? 'stop' : 'stops'} away`}
            </p>
          </div>
        </div>

        {/* Live ETA Badge */}
        <div className="self-start sm:self-auto bg-blue-50/80 px-3.5 py-1.5 rounded-xl border border-blue-200 text-right">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">
            {isDelivered ? 'Dropoff Status' : 'Live ETA Countdown'}
          </span>
          <span className="font-extrabold text-xs text-blue-900 flex items-center gap-1 justify-end">
            {!isDelivered && <Zap className="w-3 h-3 text-amber-500 fill-amber-400" />}
            {isDelivered ? 'Delivered & Verified' : `~${Math.max(6, Math.round(15 * (1 - progress * 0.8)))} mins away`}
          </span>
        </div>
      </div>

      {/* Interactive SVG Delivery Route Map with Live Moving Van */}
      <div className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-inner flex items-center justify-center">
        {/* Background stylized grid */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(#38bdf8 1px, transparent 1px), radial-gradient(#38bdf8 1px, #0f172a 1px)',
            backgroundSize: '24px 24px',
            backgroundPosition: '0 0, 12px 12px',
          }}
        />

        {/* Dynamic Road Path SVG */}
        <svg
          className="w-full h-full absolute inset-0 p-6 pointer-events-none"
          viewBox="0 0 500 220"
          preserveAspectRatio="none"
        >
          {/* Base road outline */}
          <path
            d="M 60 160 Q 250 30 440 60"
            fill="none"
            stroke="#1e293b"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 60 160 Q 250 30 440 60"
            fill="none"
            stroke="#334155"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Active GPS Route line */}
          <path
            d="M 60 160 Q 250 30 440 60"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="3.5"
            strokeDasharray="8 6"
            strokeLinecap="round"
            className="animate-pulse"
          />

          {/* Origin: Regional Distribution Hub */}
          <circle cx="60" cy="160" r="10" fill="#1e293b" stroke="#64748b" strokeWidth="3" />
          <text x="60" y="190" fill="#94a3b8" fontSize="10" textAnchor="middle" fontWeight="bold">
            Sort Facility
          </text>

          {/* Destination: Customer Address */}
          <circle cx="440" cy="60" r="10" fill="#059669" stroke="#34d399" strokeWidth="3" />
          <text x="440" y="90" fill="#6ee7b7" fontSize="10" textAnchor="middle" fontWeight="bold">
            Destination
          </text>

          {/* Dynamic Moving Courier Van Marker */}
          <g
            transform={`translate(${coords.x}, ${coords.y})`}
            className="transition-transform duration-700 ease-out"
          >
            <circle cx="0" cy="0" r="22" fill="#0284c7" opacity="0.25" className="animate-ping" />
            <circle cx="0" cy="0" r="14" fill="#0284c7" stroke="#ffffff" strokeWidth="3" />
            <foreignObject x="-10" y="-10" width="20" height="20">
              <div className="flex items-center justify-center w-full h-full text-white">
                <Truck className="w-3.5 h-3.5" />
              </div>
            </foreignObject>
          </g>
        </svg>

        {/* Live Telemetry Floating Pill (Top-Left) */}
        <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80 text-[11px] text-slate-300 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Speed: <strong className="text-white font-mono">{isDelivered ? '0 mph' : `${speed} mph`}</strong></span>
          <span className="text-slate-600">•</span>
          <span className="hidden sm:inline text-slate-400 truncate max-w-[170px]">{driver.currentLocationName}</span>
        </div>

        {/* Destination Floating Pill (Bottom-Right) */}
        <div className="absolute bottom-3 right-3 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80 text-[11px] text-slate-300 flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-emerald-400" />
          <span className="truncate max-w-[160px] sm:max-w-none font-medium">{destinationAddress}</span>
        </div>
      </div>

      {/* Driver Contact & Info Bar */}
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
            <p className="text-xs text-slate-500">
              {driver.vehicle} • Plate <span className="font-mono font-medium text-slate-700">{driver.plate}</span>
            </p>
          </div>
        </div>

        {/* Communication Buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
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

      {/* Voice Bridge Telecom Modal */}
      {showCallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center space-y-5 border border-slate-800 shadow-2xl relative">
            <div className="relative w-20 h-20 rounded-full mx-auto overflow-hidden border-2 border-emerald-400 shadow-lg shadow-emerald-500/20">
              <img src={driver.photoUrl} alt={driver.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 border-2 border-white/20 rounded-full animate-ping" />
            </div>

            <div>
              <h4 className="font-extrabold text-lg text-white">{driver.name}</h4>
              <p className="text-xs text-emerald-400 font-mono mt-0.5">Encrypted Carrier Voice Bridge</p>
              <p className="text-xs text-slate-400 font-mono mt-1">{formatSeconds(callDuration)}</p>
            </div>

            {/* Audio Waveform Simulator */}
            <div className="flex items-center justify-center gap-1.5 h-8">
              {[12, 24, 18, 30, 16, 28, 20, 14].map((h, i) => (
                <div
                  key={i}
                  className="w-1 bg-emerald-400 rounded-full animate-pulse"
                  style={{ height: `${h}px`, animationDelay: `${i * 120}ms` }}
                />
              ))}
            </div>

            <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs text-slate-300 text-left space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-[11px]">
                <Volume2 className="w-3.5 h-3.5" />
                <span>Connected via Secure Masked Relay</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Your personal phone number is shielded. Driver can hear you clearly.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowCallModal(false)}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer transition shadow-lg shadow-rose-600/30"
            >
              End Call
            </button>
          </div>
        </div>
      )}

      {/* Real-Time Courier Chat / SMS Modal */}
      {showMessageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <img src={driver.photoUrl} alt={driver.name} className="w-8 h-8 rounded-full object-cover" />
                <div>
                  <h4 className="font-bold text-xs text-slate-900">{driver.name} (Driver)</h4>
                  <span className="text-[10px] text-emerald-600 font-medium">● Online • Approaching Stop</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMessageModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs p-1"
              >
                ✕
              </button>
            </div>

            {/* Chat Thread */}
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {chatHistory.map((msg, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl text-xs ${
                      msg.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-slate-100 text-slate-800 rounded-bl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-400 mt-0.5 px-1">{msg.time}</span>
                </div>
              ))}

              {isTypingReply && (
                <div className="flex items-center gap-1.5 text-xs text-slate-400 p-2">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100" />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200" />
                  <span className="text-[10px]">Driver is replying...</span>
                </div>
              )}
            </div>

            {/* Send Input */}
            <form onSubmit={handleSendMessage} className="flex items-center gap-2 pt-2 border-t border-slate-100">
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Leave gate code, apartment buzzer, or note..."
                className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="submit"
                disabled={!messageText.trim()}
                className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white transition shadow-sm cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
