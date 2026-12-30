import React from "react";
import { formatINR, getDiscountPercent } from "@/lib/format";

export function Price({
  price,
  originalPrice,
  size = "md",
  showDiscount = true,
  dark = false,
}: {
  price: number;
  originalPrice?: number;
  size?: "sm" | "md" | "lg";
  showDiscount?: boolean;
  dark?: boolean;
}) {
  const discount = originalPrice ? getDiscountPercent(price, originalPrice) : 0;

  const textColor = dark ? "text-white" : "text-[#0F172A]";
  const strikeColor = dark ? "text-zinc-500" : "text-[#64748B]";

  const priceClass =
    size === "lg"
      ? `text-2xl font-bold ${textColor} tabular-nums`
      : size === "sm"
      ? `text-sm font-semibold ${textColor} tabular-nums`
      : `text-lg font-bold ${textColor} tabular-nums`;

  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span className={priceClass}>{formatINR(price)}</span>
      {originalPrice && originalPrice > price && (
        <span className={`text-xs ${strikeColor} line-through tabular-nums`}>
          {formatINR(originalPrice)}
        </span>
      )}
      {showDiscount && discount > 0 && (
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
            dark
              ? "bg-white/12 text-white border border-white/15"
              : "bg-[#F0FDF4] text-[#16A34A]"
          }`}
        >
          {discount}% off
        </span>
      )}
    </div>
  );
}
