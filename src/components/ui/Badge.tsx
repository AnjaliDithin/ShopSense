import React from "react";

type BadgeVariant = "neutral" | "navy" | "accent" | "success" | "warning" | "danger";

const BADGE_STYLES: Record<BadgeVariant, string> = {
  neutral: "bg-zinc-100 text-zinc-700 border-zinc-200",
  navy: "bg-[#09090B] text-white border-[#09090B]",
  accent: "bg-zinc-100 text-[#09090B] border-zinc-300",
  success: "bg-zinc-100 text-[#09090B] border-zinc-300",
  warning: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
  danger: "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
};

export function Badge({
  variant = "neutral",
  className = "",
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 border px-2.5 py-0.5 text-xs font-medium leading-5 ${BADGE_STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
