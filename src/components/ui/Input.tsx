import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leadingIcon?: React.ReactNode;
}

export function Input({
  label,
  error,
  hint,
  leadingIcon,
  id,
  className = "",
  ...props
}: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium tracking-wide text-[#0F172A]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {leadingIcon && (
          <div className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#64748B]">
            {leadingIcon}
          </div>
        )}
        <input
          id={inputId}
          className={`h-11 w-full border bg-white text-sm text-[#09090B] placeholder:text-zinc-400 transition-colors focus:outline-none focus:ring-2 focus:ring-black/15 ${
            leadingIcon ? "pl-10 pr-3.5" : "px-3.5"
          } ${
            error
              ? "border-red-500 focus:border-red-500"
              : "border-zinc-300 focus:border-[#09090B]"
          } ${className}`}
          {...props}
        />
      </div>
      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#64748B]">{hint}</p>
      ) : null}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export function Select({
  label,
  error,
  id,
  className = "",
  children,
  ...props
}: SelectProps) {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-medium tracking-wide text-[#0F172A]"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`h-11 w-full border bg-white px-3.5 text-sm text-[#09090B] transition-colors focus:outline-none focus:ring-2 focus:ring-black/15 ${
          error
            ? "border-red-500 focus:border-red-500"
            : "border-zinc-300 focus:border-[#09090B]"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
