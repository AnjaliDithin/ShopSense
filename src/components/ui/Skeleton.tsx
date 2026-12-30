import React from "react";

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-[#E2E8F0] bg-white p-4">
      <div className="aspect-square w-full rounded-xl bg-[#F1F5F9]" />
      <div className="mt-4 space-y-2.5">
        <div className="h-3 w-20 rounded bg-[#E2E8F0]" />
        <div className="h-4 w-3/4 rounded bg-[#E2E8F0]" />
        <div className="h-3 w-1/2 rounded bg-[#F1F5F9]" />
        <div className="pt-2 flex items-center justify-between">
          <div className="h-5 w-24 rounded bg-[#E2E8F0]" />
          <div className="h-9 w-28 rounded-xl bg-[#E2E8F0]" />
        </div>
      </div>
    </div>
  );
}

export function AiMessageSkeleton() {
  return (
    <div className="animate-pulse flex items-start gap-2.5">
      <div className="h-7 w-7 shrink-0 bg-zinc-200" />
      <div className="space-y-2 border border-zinc-200 bg-zinc-50 px-4 py-3 w-4/5">
        <div className="h-3 w-5/6 rounded bg-[#E2E8F0]" />
        <div className="h-3 w-2/3 rounded bg-[#E2E8F0]" />
      </div>
    </div>
  );
}
