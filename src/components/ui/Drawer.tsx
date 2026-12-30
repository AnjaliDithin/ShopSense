"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  headerExtra,
  side = "right",
  widthClass = "max-w-md",
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: string;
  headerExtra?: React.ReactNode;
  side?: "right" | "left";
  widthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex bg-[#0F172A]/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      {side === "right" && <div className="flex-1" />}
      <aside
        className={`flex h-full w-full ${widthClass} flex-col bg-white shadow-2xl border-[#E2E8F0] ${
          side === "right" ? "border-l" : "border-r"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4">
          <div className="min-w-0">
            <div className="text-base font-semibold text-[#0F172A]">{title}</div>
            {subtitle && <p className="text-xs text-[#64748B]">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-1.5">
            {headerExtra}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="ss-scroll flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4">
            {footer}
          </div>
        )}
      </aside>
      {side === "left" && <div className="flex-1" />}
    </div>
  );
}
