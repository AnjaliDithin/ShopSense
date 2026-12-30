"use client";

import React from "react";
import { Sparkles, User } from "lucide-react";
import { AiChatMessage } from "@/types";
import { RecommendationCard } from "./RecommendationCard";

export function AiChatBubble({
  message,
  onNavigate,
}: {
  message: AiChatMessage;
  onNavigate?: () => void;
}) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex items-start justify-end gap-2.5">
        <div className="max-w-[82%] bg-[#09090B] px-4 py-2.5 text-sm leading-relaxed text-white shadow-xs">
          {message.content}
        </div>
        <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-zinc-200 text-[#09090B]">
          <User className="h-3.5 w-3.5" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#09090B] text-white shadow-xs">
        <Sparkles className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="rounded-2xl rounded-tl-xs border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm leading-relaxed text-[#0F172A]">
          {message.content}
        </div>
        {message.recommendations && message.recommendations.length > 0 && (
          <div className="space-y-2">
            {message.recommendations.map((rec) => (
              <RecommendationCard
                key={rec.product.id}
                product={rec.product}
                reason={rec.matchReason}
                compact
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
