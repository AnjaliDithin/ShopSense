"use client";

import React, { useState } from "react";
import { ArrowRight, Search, Sparkles } from "lucide-react";

const DEFAULT_SUGGESTIONS = [
  "Waterproof laptop backpack under ₹2,500.",
  "Best wireless headphones for travel.",
  "Running shoes under ₹3,000.",
];

export function SearchBar({
  variant = "ai",
  placeholder = "Describe what you're looking for...",
  initialValue = "",
  onSearch,
  onAskAi,
  showSuggestions = true,
  dark = false,
  className = "",
}: {
  variant?: "header" | "ai";
  placeholder?: string;
  initialValue?: string;
  onSearch: (query: string) => void;
  onAskAi?: (query: string) => void;
  showSuggestions?: boolean;
  dark?: boolean;
  className?: string;
}) {
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(value.trim());
  };

  if (variant === "header") {
    return (
      <form onSubmit={handleSubmit} className={`relative w-full ${className}`}>
        <Search
          className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
            dark ? "text-zinc-400" : "text-[#64748B]"
          }`}
        />
        <input
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          aria-label="Search products"
          className={
            dark
              ? "h-10 w-full rounded-xl border border-white/15 bg-white/6 pl-10 pr-24 text-sm text-white placeholder:text-zinc-400 transition-all focus:border-white/50 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/15"
              : "h-10 w-full rounded-none border border-zinc-300 bg-white pl-10 pr-24 text-sm text-[#09090B] placeholder:text-zinc-400 transition-all focus:border-[#09090B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-black/10"
          }
        />
        <span
          className={`pointer-events-none absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 px-2 py-0.5 text-[11px] font-semibold ${
            dark ? "bg-white text-[#09090B]" : "bg-[#09090B] text-white"
          }`}
        >
          <Sparkles className="h-3 w-3" />
          Find
        </span>
      </form>
    );
  }

  return (
    <div className={`w-full ${className}`}>
      <form
        onSubmit={handleSubmit}
        className={
          dark
            ? "group relative flex flex-col gap-2 rounded-2xl border border-white/15 bg-[#09090B] p-2 shadow-sm transition-all focus-within:border-white/50 focus-within:ring-4 focus-within:ring-white/10 sm:flex-row sm:items-center"
            : "group relative flex flex-col gap-2 border border-zinc-300 bg-white p-2 shadow-sm transition-all focus-within:border-[#09090B] focus-within:ring-2 focus-within:ring-black/10 sm:flex-row sm:items-center"
        }
      >
        <div className="flex flex-1 items-center gap-3 pl-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center ${
              dark ? "bg-white text-[#09090B]" : "bg-[#09090B] text-white"
            }`}
          >
            <Sparkles className="h-4 w-4" />
          </div>
          <Search
            className={`hidden h-4 w-4 shrink-0 sm:block ${
              dark ? "text-zinc-400" : "text-[#64748B]"
            }`}
          />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
            aria-label="AI smart product search"
            className={`h-10 w-full bg-transparent text-sm focus:outline-none sm:text-base ${
              dark
                ? "text-white placeholder:text-zinc-400"
                : "text-[#0F172A] placeholder:text-[#64748B]"
            }`}
          />
        </div>
        <div className="flex items-center gap-2">
          {onAskAi && (
            <button
              type="button"
              onClick={() => onAskAi(value.trim() || DEFAULT_SUGGESTIONS[0])}
              className={
                dark
                  ? "inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/8 px-3.5 text-xs font-medium text-white transition-colors hover:border-white/50 hover:bg-white/15 cursor-pointer"
                  : "inline-flex h-10 items-center justify-center gap-1.5 border border-zinc-300 bg-zinc-50 px-3.5 text-xs font-medium text-[#09090B] transition-colors hover:border-[#09090B] hover:bg-zinc-100 cursor-pointer"
              }
            >
              <Sparkles className={`h-3.5 w-3.5 ${dark ? "text-white" : "text-[#09090B]"}`} />
              Product Guide
            </button>
          )}
          <button
            type="submit"
            className={
              dark
                ? "inline-flex h-10 flex-1 items-center justify-center gap-2 bg-white px-5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-zinc-200 sm:flex-none cursor-pointer"
                : "inline-flex h-10 flex-1 items-center justify-center gap-2 bg-[#09090B] px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 sm:flex-none cursor-pointer"
            }
          >
            Search
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>

      {showSuggestions && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={`text-xs font-medium ${dark ? "text-zinc-400" : "text-[#64748B]"}`}>
            Try asking:
          </span>
          {DEFAULT_SUGGESTIONS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                setValue(prompt);
                onSearch(prompt);
              }}
              className={
                dark
                  ? "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/6 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-all hover:border-white hover:bg-white hover:text-[#09090B] cursor-pointer"
                  : "inline-flex items-center gap-1.5 border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-[#09090B] transition-all hover:border-[#09090B] hover:bg-[#09090B] hover:text-white cursor-pointer"
              }
            >
              <Sparkles className="h-3 w-3 text-current" />
              {prompt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
