import React from 'react';

export const CardSkeleton = () => {
  return (
    <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between gap-6 animate-pulse">
      <div className="flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <div className="h-5 bg-slate-800 rounded w-1/3"></div>
          <div className="h-5 bg-slate-800 rounded w-1/4"></div>
        </div>
        <div className="h-6 bg-slate-800 rounded w-3/4 mt-2"></div>
        <div className="h-4 bg-slate-800 rounded w-1/2"></div>
      </div>
      <div className="border-t border-slate-800/60 pt-4 flex justify-end gap-2">
        <div className="h-8 bg-slate-800 rounded w-10"></div>
        <div className="h-8 bg-slate-800 rounded w-10"></div>
      </div>
    </div>
  );
};

export const TableSkeleton = ({ rows = 5 }) => {
  return (
    <div className="border border-slate-800/60 rounded-2xl overflow-hidden animate-pulse">
      <div className="h-10 bg-slate-900 border-b border-slate-800"></div>
      <div className="divide-y divide-slate-800/40">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="p-4 flex gap-4 items-center">
            <div className="h-4 bg-slate-800 rounded w-1/4"></div>
            <div className="h-4 bg-slate-800 rounded w-1/3"></div>
            <div className="h-4 bg-slate-800 rounded w-1/12"></div>
            <div className="h-4 bg-slate-800 rounded w-1/6 ml-auto"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MetricsSkeleton = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-pulse">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 h-24"></div>
      ))}
    </div>
  );
};
