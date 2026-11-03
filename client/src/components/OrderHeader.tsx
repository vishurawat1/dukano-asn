import React, { useState } from 'react';
import { 
  Copy, 
  Check, 
  Printer, 
  ArrowLeft, 
  CheckCircle2, 
  Truck, 
  Package, 
  Clock, 
  Calendar, 
  UserCheck, 
  XCircle, 
  AlertTriangle,
  FileText
} from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface OrderHeaderProps {
  order: Order;
  onBack: () => void;
  onRequestCancel?: () => void;
  onOpenInvoice?: () => void;
}

export const OrderHeader: React.FC<OrderHeaderProps> = ({ 
  order, 
  onBack, 
  onRequestCancel,
  onOpenInvoice 
}) => {
  const [copied, setCopied] = useState(false);

  const copyOrderId = () => {
    navigator.clipboard.writeText(order.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'delivered':
        return {
          label: 'Delivered',
          container: 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-2 ring-emerald-500/10',
          icon: CheckCircle2,
          pulse: false,
        };
      case 'dispatched':
        return {
          label: 'In Transit',
          container: 'bg-blue-50 text-blue-800 border-blue-300 ring-2 ring-blue-500/10',
          icon: Truck,
          pulse: true,
        };
      case 'preparing':
        return {
          label: 'Preparing & Packing',
          container: 'bg-amber-50 text-amber-800 border-amber-300 ring-2 ring-amber-500/10',
          icon: Package,
          pulse: true,
        };
      case 'confirmed':
        return {
          label: 'Confirmed',
          container: 'bg-indigo-50 text-indigo-800 border-indigo-300 ring-2 ring-indigo-500/10',
          icon: CheckCircle2,
          pulse: true,
        };
      case 'pending':
        return {
          label: 'Order Processing',
          container: 'bg-slate-100 text-slate-800 border-slate-300 ring-2 ring-slate-400/10',
          icon: Clock,
          pulse: true,
        };
      case 'cancelled':
        return {
          label: 'Cancelled',
          container: 'bg-rose-50 text-rose-800 border-rose-300 ring-2 ring-rose-500/10',
          icon: XCircle,
          pulse: false,
        };
      default:
        return {
          label: status,
          container: 'bg-slate-100 text-slate-800 border-slate-300',
          icon: Clock,
          pulse: false,
        };
    }
  };

  const badge = getStatusBadge(order.status);
  const StatusIcon = badge.icon;
  const formattedDate = new Date(order.orderDate).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = new Date(order.orderDate).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const canCancel = order.status === 'pending' || order.status === 'confirmed';

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Top action row */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 px-3.5 py-2 rounded-xl transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Look Up Another Order</span>
        </button>

        <div className="flex items-center gap-2">
          {canCancel && onRequestCancel && (
            <button
              type="button"
              onClick={onRequestCancel}
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-xl transition cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Cancel Order</span>
            </button>
          )}

          {onOpenInvoice && (
            <button
              type="button"
              onClick={onOpenInvoice}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 px-3 py-1.5 rounded-xl transition cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              <span>Tax Invoice</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl transition cursor-pointer"
            title="Print receipt or save as PDF"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Print Receipt</span>
          </button>
        </div>
      </div>

      {/* Main Order Identity Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-1">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Order</span>
            <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-xl border border-slate-200">
              <span className="font-mono font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
                {order.id}
              </span>
              <button
                type="button"
                onClick={copyOrderId}
                className="text-slate-400 hover:text-slate-700 p-1 rounded transition cursor-pointer"
                title="Copy Order Number"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            {copied && (
              <span className="text-[11px] font-semibold text-emerald-600 animate-fadeIn">
                Copied to clipboard
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Placed {formattedDate} at {formattedTime}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verified Customer: <strong className="text-slate-800">{order.customer.name}</strong></span>
            </div>
          </div>
        </div>

        {/* Big Status Badge */}
        <div className="flex flex-col sm:items-end">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Delivery Status
          </span>
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border font-extrabold text-sm sm:text-base ${badge.container}`}
          >
            {badge.pulse ? (
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-current"></span>
              </span>
            ) : (
              <StatusIcon className="w-5 h-5 shrink-0" />
            )}
            <span>{badge.label}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
