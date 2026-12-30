import React from "react";
import { Loader2 } from "lucide-react";

type ButtonVariant = "primary" | "accent" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#09090B] text-white hover:bg-zinc-800 shadow-xs border border-[#09090B]",
  accent:
    "bg-black text-white hover:bg-zinc-800 shadow-xs border border-black",
  secondary:
    "bg-zinc-100 text-[#09090B] hover:bg-zinc-200 border border-zinc-200",
  outline:
    "bg-white text-[#09090B] hover:bg-zinc-100 border border-zinc-300 hover:border-[#09090B]",
  ghost:
    "bg-transparent text-[#09090B] hover:bg-zinc-100 border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs gap-1.5 rounded-none",
  md: "h-11 px-5 text-sm gap-2 rounded-none",
  lg: "h-12 px-6 text-sm gap-2 rounded-none",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  className = "",
  disabled,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? "w-full" : ""
      } ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
