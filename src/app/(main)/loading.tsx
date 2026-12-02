import React from "react";

export default function MainLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-pulse">
      <div className="h-8 w-56 rounded-xl bg-amber-900/10" />
      <div className="h-4 w-96 max-w-full rounded-lg bg-slate-200/80" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        <div className="h-64 rounded-3xl bg-white/70 border border-amber-900/10" />
        <div className="h-64 rounded-3xl bg-white/70 border border-amber-900/10" />
        <div className="h-64 rounded-3xl bg-white/70 border border-amber-900/10" />
      </div>
    </div>
  );
}
