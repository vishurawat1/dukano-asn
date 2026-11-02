import React from 'react';

export const SkeletonLoader: React.FC = () => {
  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-pulse">
      {/* Top Header Skeleton */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <div className="flex justify-between items-center">
          <div className="h-6 w-36 bg-slate-200 rounded-lg" />
          <div className="h-8 w-28 bg-slate-200 rounded-xl" />
        </div>
        <div className="flex flex-col sm:flex-row justify-between gap-4 pt-2">
          <div className="space-y-2">
            <div className="h-7 w-48 bg-slate-200 rounded-lg" />
            <div className="h-4 w-64 bg-slate-100 rounded-md" />
          </div>
          <div className="h-10 w-36 bg-slate-200 rounded-2xl" />
        </div>
      </div>

      {/* Timeline Skeleton */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <div className="h-6 w-32 bg-slate-200 rounded-lg" />
          <div className="h-6 w-44 bg-slate-100 rounded-lg" />
        </div>
        <div className="grid grid-cols-5 gap-4 pt-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex flex-col items-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-slate-200" />
              <div className="h-3 w-16 bg-slate-200 rounded" />
              <div className="h-2 w-20 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Two column grid skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4">
          <div className="h-5 w-32 bg-slate-200 rounded" />
          <div className="space-y-3 pt-2">
            {[1, 2].map((i) => (
              <div key={i} className="flex gap-4">
                <div className="w-16 h-16 bg-slate-200 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 w-3/4 bg-slate-200 rounded" />
                  <div className="h-3 w-1/2 bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
          <div className="h-5 w-36 bg-slate-200 rounded" />
          <div className="h-24 bg-slate-100 rounded-2xl" />
          <div className="h-28 bg-slate-100 rounded-2xl" />
        </div>
      </div>
    </div>
  );
};
