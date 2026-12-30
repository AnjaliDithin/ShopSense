import React from "react";
import { Star } from "lucide-react";

export function Rating({
  rating,
  reviewCount,
  size = "sm",
  showCount = true,
  dark = false,
}: {
  rating: number;
  reviewCount?: number;
  size?: "sm" | "md";
  showCount?: boolean;
  dark?: boolean;
}) {
  const iconClass = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  const rounded = Math.round(rating * 2) / 2;

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.floor(rounded);
          const half = !filled && star - 0.5 === rounded;
          return (
            <Star
              key={star}
              className={`${iconClass} ${
                filled || half
                  ? dark
                    ? "fill-white text-white"
                    : "fill-amber-400 text-amber-400"
                  : dark
                  ? "fill-zinc-700 text-zinc-700"
                  : "fill-[#E2E8F0] text-[#E2E8F0]"
              }`}
            />
          );
        })}
      </div>
      <span
        className={`text-xs font-semibold tabular-nums ${
          dark ? "text-white" : "text-[#0F172A]"
        }`}
      >
        {rating.toFixed(1)}
      </span>
      {showCount && reviewCount !== undefined && (
        <span
          className={`text-xs tabular-nums ${
            dark ? "text-zinc-400" : "text-[#64748B]"
          }`}
        >
          ({reviewCount.toLocaleString("en-IN")})
        </span>
      )}
    </div>
  );
}
