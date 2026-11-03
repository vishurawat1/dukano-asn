import React, { useState } from 'react';
import {
  ShieldCheck,
  Camera,
  Star,
  Printer,
  RotateCcw,
  Sparkles,
  ThumbsUp,
  Copy,
  Check,
  HelpCircle,
} from 'lucide-react';
import { Order } from '../types';

interface ProofOfDeliveryCardProps {
  order: Order;
  onSubmitFeedback: (feedback: { rating: number; tags?: string[]; tipAmount?: number; comment?: string }) => Promise<void>;
  onOpenReturnModal: () => void;
  onOpenHelp: () => void;
}

export const ProofOfDeliveryCard: React.FC<ProofOfDeliveryCardProps> = ({
  order,
  onSubmitFeedback,
  onOpenReturnModal,
  onOpenHelp,
}) => {
  const pod = order.delivery.proofOfDelivery;
  const existingFeedback = order.delivery.feedback;
  const returnRequest = order.delivery.returnRequest;

  const [rating, setRating] = useState<number>(existingFeedback?.rating || 5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [selectedTags, setSelectedTags] = useState<string[]>(existingFeedback?.tags || ['Super Fast', 'Handled with Care']);
  const [tipAmount, setTipAmount] = useState<number>(existingFeedback?.tipAmount ?? 3);
  const [comment, setComment] = useState<string>(existingFeedback?.comment || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  const availableTags = ['Super Fast', 'Handled with Care', 'Followed Instructions', 'Friendly Driver', 'Great Packaging'];

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleCopyCode = () => {
    if (!pod?.carrierConfirmationCode) return;
    navigator.clipboard.writeText(pod.carrierConfirmationCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmitFeedback({
        rating,
        tags: selectedTags,
        tipAmount,
        comment: comment.trim(),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!pod && order.status !== 'delivered') {
    return null;
  }

  const deliveryTimestamp = pod?.deliveredAt
    ? new Date(pod.deliveredAt).toLocaleString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
    : 'Completed on recent courier dropoff';

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
      {/* Proof of Delivery Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-slate-900">
                Official Proof of Delivery (POD)
              </h3>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Verified Dropoff
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Electronic delivery verification confirmation issued by {order.delivery.carrier}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={onOpenHelp}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
            <span>Delivery Inquiry</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span>Print POD Certificate</span>
          </button>
        </div>
      </div>

      {/* POD Verification Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Verification Details */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Carrier Confirmation Code
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-mono font-bold text-xs sm:text-sm text-slate-900">
                {pod?.carrierConfirmationCode || `DKN-POD-${order.orderNumber}-VERIFIED`}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                title="Copy confirmation code"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Delivered At
              </span>
              <span className="font-semibold text-slate-800">{deliveryTimestamp}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Dropoff Location
              </span>
              <span className="font-semibold text-slate-800">{pod?.location || 'Front Door / Porch Reception'}</span>
            </div>
          </div>

          <div className="text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Recipient Verification
            </span>
            <span className="font-semibold text-slate-800">{pod?.recipientName || `${order.customer.name} (Direct Hand-off)`}</span>
          </div>

          {pod?.signatureName && (
            <div className="pt-2 border-t border-slate-200/80 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Digital Signature on file:</span>
              <span className="font-mono font-semibold text-slate-700 italic bg-white px-2 py-0.5 rounded border border-slate-200">
                ✍️ {pod.signatureName}
              </span>
            </div>
          )}
        </div>

        {/* Doorstep Delivery Photo */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 min-h-[140px] flex items-center justify-center group">
          <img
            src={pod?.photoUrl || 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600&auto=format&fit=crop&q=80'}
            alt="Doorstep Delivery Proof"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
            <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur px-2.5 py-1 rounded-lg">
              <Camera className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[11px] font-medium">Doorstep Photo Snapshot</span>
            </div>
            <button
              type="button"
              onClick={() => setShowPhotoModal(true)}
              className="bg-white/20 hover:bg-white/30 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-semibold text-white transition cursor-pointer"
            >
              Enlarge Photo
            </button>
          </div>
        </div>
      </div>

      {/* Return Merchandise Authorization Banner (if Return initiated) */}
      {returnRequest ? (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xs text-amber-900">Return Authorized</span>
                <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-white text-amber-800 border border-amber-300">
                  {returnRequest.rmaNumber}
                </span>
              </div>
              <p className="text-[11px] text-amber-700 mt-0.5">
                Dropoff package at any carrier partner. Status: <strong className="capitalize">{returnRequest.status.replace('_', ' ')}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenReturnModal}
            className="text-xs font-semibold text-amber-800 hover:text-amber-900 underline underline-offset-2 shrink-0 cursor-pointer"
          >
            View Return QR & Label
          </button>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
          <div className="text-slate-600">
            <span className="font-semibold text-slate-800">Need to return or exchange any item?</span>
            <span className="block text-[11px] text-slate-500">Items can be returned within 30 days for a full instant refund.</span>
          </div>
          <button
            type="button"
            onClick={onOpenReturnModal}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-semibold border border-slate-200 shadow-sm transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Start Return / Replace</span>
          </button>
        </div>
      )}

      {/* Interactive Delivery Experience & Courier Rating */}
      <div className="pt-2 border-t border-slate-100">
        {existingFeedback ? (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <ThumbsUp className="w-4 h-4 text-emerald-600" />
                <span className="font-bold text-xs text-slate-900">Your Verified Delivery Feedback</span>
              </div>
              <div className="flex items-center text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-3.5 h-3.5 ${s <= existingFeedback.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                  />
                ))}
              </div>
            </div>

            {existingFeedback.comment && (
              <p className="text-xs text-slate-600 italic">
                "{existingFeedback.comment}"
              </p>
            )}

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {existingFeedback.tags.map((t) => (
                <span key={t} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                  ✓ {t}
                </span>
              ))}
              {existingFeedback.tipAmount ? (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
                  💵 ${existingFeedback.tipAmount} Tip Sent to Courier
                </span>
              ) : null}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitReview} className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  How was your delivery experience?
                </h4>
                <p className="text-[11px] text-slate-500">
                  Rate driver {order.delivery.driver?.name || 'courier'} and let us know how we did.
                </p>
              </div>

              {/* 5 Stars */}
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((starVal) => {
                  const active = hoverRating ? starVal <= hoverRating : starVal <= rating;
                  return (
                    <button
                      key={starVal}
                      type="button"
                      onMouseEnter={() => setHoverRating(starVal)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(starVal)}
                      className="p-1 cursor-pointer focus:outline-none transition-transform hover:scale-125"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          active
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 hover:text-amber-200'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compliments Chips */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Quick Compliments
              </span>
              <div className="flex flex-wrap gap-1.5">
                {availableTags.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`text-xs px-2.5 py-1 rounded-xl border transition cursor-pointer ${
                        isSelected
                          ? 'bg-amber-100/80 border-amber-300 text-amber-900 font-semibold'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {isSelected ? '✓ ' : '+ '}
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Courier Tip */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
              <div className="text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Add Courier Tip (Optional)</span>
                <span className="block text-[11px] text-slate-400">100% of tips go directly to your driver.</span>
              </div>
              <div className="flex items-center gap-1.5">
                {[0, 2, 3, 5].map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => setTipAmount(amount)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      tipAmount === amount
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {amount === 0 ? 'No tip' : `$${amount}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Comment Textarea */}
            <div className="space-y-1">
              <textarea
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Leave an optional comment or note for the delivery team..."
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition cursor-pointer shadow-sm flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <span>Submitting Feedback...</span>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Submit Delivery Review & Tip</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>

      {/* Enlarged Photo Lightbox Modal */}
      {showPhotoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 rounded-3xl p-4 max-w-xl w-full border border-slate-800 space-y-3 relative">
            <button
              type="button"
              onClick={() => setShowPhotoModal(false)}
              className="absolute top-3 right-3 text-white/70 hover:text-white p-1 rounded-full bg-black/40"
            >
              ✕
            </button>
            <div className="rounded-2xl overflow-hidden max-h-[70vh]">
              <img
                src={pod?.photoUrl || 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=1000&auto=format&fit=crop&q=80'}
                alt="Enlarged Doorstep Delivery Proof"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="text-white text-xs flex items-center justify-between px-2">
              <span>Doorstep Delivery Verification Snapshot</span>
              <span className="font-mono text-[11px] text-slate-400">{pod?.carrierConfirmationCode}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
