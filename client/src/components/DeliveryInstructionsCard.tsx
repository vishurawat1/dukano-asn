import React, { useState } from 'react';
import { FileEdit, Check, Sparkles, Loader2 } from 'lucide-react';

interface DeliveryInstructionsCardProps {
  currentInstructions?: string;
  onSave: (instructions: string) => Promise<void>;
}

export const DeliveryInstructionsCard: React.FC<DeliveryInstructionsCardProps> = ({
  currentInstructions = '',
  onSave,
}) => {
  const [instructions, setInstructions] = useState(currentInstructions);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const presets = [
    'Leave at front porch / door',
    'Gate code #4012',
    'Leave with building concierge',
    'Call phone upon arrival',
  ];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave(instructions);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-700">
            <FileEdit className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">Delivery Instructions</h4>
            <span className="text-[11px] text-slate-400">Sent directly to driver</span>
          </div>
        </div>

        {isSaved && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 animate-fadeIn">
            <Check className="w-3 h-3" />
            Saved!
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-3">
        <textarea
          rows={2}
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder="Add instructions for courier (e.g. gate code, leave with neighbor)..."
          className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 transition"
        />

        {/* Quick Suggestion Chips */}
        <div className="flex flex-wrap gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setInstructions(preset)}
              className="text-[10px] font-medium px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer"
            >
              + {preset}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full py-2.5 rounded-xl font-bold text-xs bg-slate-900 hover:bg-slate-800 active:scale-98 text-white transition flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Saving to Courier...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Update Courier Instructions</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
