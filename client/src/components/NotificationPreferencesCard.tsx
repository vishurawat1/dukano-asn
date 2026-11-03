import React, { useState } from 'react';
import { Bell, Check, Smartphone, Mail } from 'lucide-react';

interface NotificationPreferencesProps {
  customerPhone: string;
  customerEmail: string;
}

export const NotificationPreferencesCard: React.FC<NotificationPreferencesProps> = ({
  customerPhone,
  customerEmail,
}) => {
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const toggleSms = () => {
    setSmsAlerts(!smsAlerts);
    flashSaved();
  };

  const toggleEmail = () => {
    setEmailAlerts(!emailAlerts);
    flashSaved();
  };

  const flashSaved = () => {
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-50 border border-purple-200/80 flex items-center justify-center text-purple-600">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">Delivery Notifications</h4>
            <span className="text-[11px] text-slate-400">Real-time carrier SMS & email</span>
          </div>
        </div>

        {savedFeedback && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 animate-fadeIn">
            <Check className="w-3 h-3" />
            Preferences Saved
          </span>
        )}
      </div>

      <div className="space-y-3 text-xs">
        {/* SMS Toggle */}
        <label className="flex items-start justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/70 hover:bg-slate-100/60 transition cursor-pointer">
          <div className="flex items-start gap-2.5">
            <Smartphone className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
            <div>
              <p className="font-bold text-slate-900">SMS Out-for-Delivery Alerts</p>
              <p className="text-[11px] text-slate-500">Text alerts when courier is within 5 stops: <span className="font-mono">{customerPhone}</span></p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={smsAlerts}
            onChange={toggleSms}
            className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 cursor-pointer mt-0.5"
          />
        </label>

        {/* Email Toggle */}
        <label className="flex items-start justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/70 hover:bg-slate-100/60 transition cursor-pointer">
          <div className="flex items-start gap-2.5">
            <Mail className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
            <div>
              <p className="font-bold text-slate-900">Email Delivery Confirmation</p>
              <p className="text-[11px] text-slate-500">Photo proof of delivery sent to: <span className="font-mono">{customerEmail}</span></p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={emailAlerts}
            onChange={toggleEmail}
            className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 cursor-pointer mt-0.5"
          />
        </label>
      </div>
    </div>
  );
};
