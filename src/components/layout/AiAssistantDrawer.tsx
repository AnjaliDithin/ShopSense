"use client";

import React, { useEffect, useRef, useState } from "react";
import { RotateCcw, Send, Sparkles } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Drawer } from "@/components/ui/Drawer";
import { AiChatBubble } from "@/components/shop/AiChatBubble";
import { AiMessageSkeleton } from "@/components/ui/Skeleton";

const SUGGESTED_PROMPTS = [
  "I need a laptop backpack for office use under ₹3,000.",
  "Best wireless headphones for travel.",
  "Running shoes under ₹3,000.",
  "Skincare serum for sensitive skin.",
];

export function AiAssistantDrawer() {
  const {
    isAiOpen,
    setAiOpen,
    aiMessages,
    isAiTyping,
    sendAiMessage,
    resetAiChat,
  } = useStore();
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAiOpen) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [aiMessages, isAiTyping, isAiOpen]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendAiMessage(input);
    setInput("");
  };

  return (
    <>
      {/* Floating Concierge Trigger */}
      <button
        type="button"
        onClick={() => setAiOpen(true)}
        aria-label="Open Product Concierge"
        className="fixed bottom-12 right-4 z-30 inline-flex items-center gap-2.5 border border-white/25 bg-[#09090B] px-4 py-3 text-sm font-semibold text-white shadow-2xl shadow-black/60 transition-all hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#09090B] group cursor-pointer sm:bottom-6 sm:right-6"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#09090B] transition-colors group-hover:bg-[#09090B] group-hover:text-white">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
        <span className="hidden sm:inline">Product Concierge</span>
        <span className="sm:hidden">Guide</span>
      </button>

      <Drawer
        open={isAiOpen}
        onClose={() => setAiOpen(false)}
        widthClass="max-w-lg"
        title={
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center bg-[#09090B] text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <span>ShopSense Concierge</span>
          </div>
        }
        subtitle="Personalized product discovery & style matching"
        headerExtra={
          <button
            type="button"
            onClick={resetAiChat}
            title="Reset conversation"
            aria-label="Reset conversation"
            className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        }
        footer={
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendAiMessage(prompt)}
                  className="border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-medium text-[#09090B] transition-colors hover:border-[#09090B] hover:bg-[#09090B] hover:text-white cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <form onSubmit={handleSend} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for products, specs, or budget (e.g. under ₹3,000)..."
                aria-label="Message AI shopping assistant"
                className="h-11 flex-1 border border-zinc-300 bg-white px-3.5 text-sm text-[#09090B] placeholder:text-zinc-400 focus:border-[#09090B] focus:outline-none focus:ring-2 focus:ring-black/15"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#09090B] text-white transition-colors hover:bg-zinc-800 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        }
      >
        <div className="space-y-4">
          {aiMessages.map((msg) => (
            <AiChatBubble
              key={msg.id}
              message={msg}
              onNavigate={() => setAiOpen(false)}
            />
          ))}
          {isAiTyping && <AiMessageSkeleton />}
          <div ref={endRef} />
        </div>
      </Drawer>
    </>
  );
}
