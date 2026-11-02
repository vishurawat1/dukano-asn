import React, { useState } from 'react';
import { 
  Check, 
  Clock, 
  Package, 
  Truck, 
  CheckCircle2, 
  FileText, 
  MapPin, 
  ChevronDown, 
  ChevronUp, 
  Radio,
  Calendar
} from 'lucide-react';
import { TimelineCheckpoint, TimelineEvent, OrderStatus } from '../types';

interface OrderTimelineProps {
  timeline: TimelineCheckpoint[];
  currentStatus: OrderStatus;
  activityLog?: TimelineEvent[];
}

export const OrderTimeline: React.FC<OrderTimelineProps> = ({
  timeline,
  currentStatus: _currentStatus,
  activityLog = [],
}) => {
  const [showAllActivities, setShowAllActivities] = useState(false);

  const getStageIcon = (stage: OrderStatus, sizeClass = 'w-5 h-5') => {
    switch (stage) {
      case 'pending':
        return <FileText className={sizeClass} />;
      case 'confirmed':
        return <CheckCircle2 className={sizeClass} />;
      case 'preparing':
        return <Package className={sizeClass} />;
      case 'dispatched':
        return <Truck className={sizeClass} />;
      case 'delivered':
        return <Check className={sizeClass} />;
      default:
        return <Clock className={sizeClass} />;
    }
  };

  const formatTimestamp = (isoString: string | null) => {
    if (!isoString) return null;
    const date = new Date(isoString);
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
    };
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              Order Timeline
            </h2>
            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-brand-50 text-brand-700 border border-brand-200">
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-ping" />
              Live Tracking
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time stage progression through warehouse fulfillment and carrier transit.
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-medium text-slate-500 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200/60 self-start sm:self-auto">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-2 ring-blue-200 animate-pulse" />
            <span>Current</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
            <span>Upcoming</span>
          </div>
        </div>
      </div>

      {/* DESKTOP Stepper (md & up) */}
      <div className="hidden md:block pt-2">
        <div className="grid grid-cols-5 relative">
          {timeline.map((step, index) => {
            const isCompleted = step.status === 'completed';
            const isCurrent = step.status === 'current';
            const isUpcoming = step.status === 'upcoming';
            const formatted = formatTimestamp(step.timestamp);
            const isLast = index === timeline.length - 1;

            return (
              <div key={step.stage} className="relative flex flex-col items-center text-center group px-2">
                {/* Connecting Horizontal Line */}
                {!isLast && (
                  <div className="absolute top-5 left-1/2 w-full h-1 -z-0">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isCompleted
                          ? 'bg-emerald-500'
                          : isCurrent
                          ? 'bg-gradient-to-r from-emerald-500 via-blue-400 to-slate-200'
                          : 'bg-slate-200 border-t border-dashed border-slate-300'
                      }`}
                    />
                  </div>
                )}

                {/* Stage Circle Node */}
                <div className="relative z-10 mb-3">
                  {isCompleted && (
                    <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 ring-4 ring-white">
                      <Check className="w-5 h-5 stroke-[2.5]" />
                    </div>
                  )}

                  {isCurrent && (
                    <div className="relative">
                      <div className="absolute -inset-1.5 rounded-full bg-blue-400/40 animate-ping" />
                      <div className="relative w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30 ring-4 ring-white">
                        {getStageIcon(step.stage, 'w-5 h-5')}
                      </div>
                    </div>
                  )}

                  {isUpcoming && (
                    <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 border-2 border-slate-300 flex items-center justify-center ring-4 ring-white">
                      {getStageIcon(step.stage, 'w-4 h-4')}
                    </div>
                  )}
                </div>

                {/* Status Label */}
                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-1">
                    <h3
                      className={`text-xs font-bold tracking-tight uppercase ${
                        isCompleted
                          ? 'text-emerald-700'
                          : isCurrent
                          ? 'text-blue-700 font-extrabold'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </h3>
                  </div>

                  <p
                    className={`text-[11px] leading-tight max-w-[130px] mx-auto ${
                      isCurrent
                        ? 'text-slate-800 font-semibold'
                        : isCompleted
                        ? 'text-slate-600'
                        : 'text-slate-400'
                    }`}
                  >
                    {step.description}
                  </p>

                  {/* Timestamp / Estimated Date */}
                  {formatted ? (
                    <div className="text-[10px] text-slate-500 font-medium pt-1">
                      <div>{formatted.date}</div>
                      <div className="text-slate-400 font-mono">{formatted.time}</div>
                    </div>
                  ) : step.estimatedDate ? (
                    <div className="text-[10px] text-blue-600 font-medium pt-1">
                      Est. {step.estimatedDate}
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-400 italic pt-1">Upcoming</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MOBILE Stepper (Vertical layout for small screens) */}
      <div className="block md:hidden space-y-0 relative">
        <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-slate-200 -z-0" />
        {timeline.map((step, idx) => {
          const isCompleted = step.status === 'completed';
          const isCurrent = step.status === 'current';
          const isUpcoming = step.status === 'upcoming';
          const formatted = formatTimestamp(step.timestamp);
          const isLast = idx === timeline.length - 1;

          return (
            <div key={step.stage} className="relative flex items-start gap-4 pb-6 last:pb-0">
              {/* Vertical line segment coloring */}
              {!isLast && (
                <div
                  className={`absolute left-[19px] top-8 bottom-0 w-0.5 -z-0 ${
                    isCompleted
                      ? 'bg-emerald-500'
                      : isCurrent
                      ? 'bg-gradient-to-b from-blue-500 to-slate-200'
                      : 'bg-slate-200'
                  }`}
                />
              )}

              {/* Node Icon */}
              <div className="relative z-10 shrink-0">
                {isCompleted && (
                  <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-md ring-4 ring-white">
                    <Check className="w-5 h-5 stroke-[2.5]" />
                  </div>
                )}
                {isCurrent && (
                  <div className="relative">
                    <div className="absolute -inset-1 rounded-full bg-blue-400/40 animate-ping" />
                    <div className="relative w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md ring-4 ring-white">
                      {getStageIcon(step.stage, 'w-5 h-5')}
                    </div>
                  </div>
                )}
                {isUpcoming && (
                  <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 border-2 border-slate-300 flex items-center justify-center ring-4 ring-white">
                    {getStageIcon(step.stage, 'w-4 h-4')}
                  </div>
                )}
              </div>

              {/* Node Content */}
              <div
                className={`flex-1 rounded-2xl p-3.5 border transition-all ${
                  isCurrent
                    ? 'bg-blue-50/70 border-blue-200 shadow-sm'
                    : isCompleted
                    ? 'bg-white border-slate-200'
                    : 'bg-slate-50/50 border-slate-200/60 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold uppercase tracking-wider ${
                      isCurrent
                        ? 'text-blue-800'
                        : isCompleted
                        ? 'text-slate-900'
                        : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </span>
                  {isCurrent && (
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-600 text-white animate-pulse">
                      Current Stage
                    </span>
                  )}
                  {isCompleted && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Done
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {step.description}
                </p>

                {formatted ? (
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{formatted.date} at {formatted.time}</span>
                  </div>
                ) : step.estimatedDate ? (
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100 text-[11px] text-blue-600 font-medium">
                    <Clock className="w-3.5 h-3.5 text-blue-500" />
                    <span>Expected: {step.estimatedDate}</span>
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {/* Real-time Activity Log (Expandable Feed) */}
      {activityLog.length > 0 && (
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Live Carrier & Warehouse Log ({activityLog.length} events)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowAllActivities(!showAllActivities)}
              className="text-xs font-semibold text-brand-700 hover:text-brand-800 flex items-center gap-1 cursor-pointer"
            >
              <span>{showAllActivities ? 'Show Less' : 'View Full Log'}</span>
              {showAllActivities ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="space-y-3">
            {(showAllActivities ? activityLog : activityLog.slice(0, 2)).map((act, idx) => {
              const actTime = formatTimestamp(act.timestamp);
              const isLatest = idx === 0;

              return (
                <div
                  key={act.id}
                  className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    isLatest
                      ? 'bg-slate-50 border-brand-200 ring-1 ring-brand-500/10'
                      : 'bg-white border-slate-200/80'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isLatest ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-900">{act.title}</h4>
                        {isLatest && (
                          <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-brand-100 text-brand-800">
                            Latest
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{act.description}</p>
                      {act.location && (
                        <div className="text-[11px] text-slate-400 font-medium mt-1">
                          📍 {act.location}
                        </div>
                      )}
                    </div>
                  </div>

                  {actTime && (
                    <div className="text-[11px] text-slate-400 font-mono sm:text-right shrink-0">
                      <div>{actTime.date}</div>
                      <div>{actTime.time}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
