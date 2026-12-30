"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag, Sparkles } from "lucide-react";
import { Product } from "@/types";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import { Rating } from "@/components/ui/Rating";

export function RecommendationCard({
  product,
  reason,
  compact = false,
  onNavigate,
}: {
  product: Product;
  reason?: string;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const { addToCart } = useStore();

  return (
    <div
      className={`flex gap-3 border border-zinc-200 bg-white transition-colors hover:border-[#09090B] ${
        compact ? "p-2.5" : "p-3.5"
      }`}
    >
      <Link
        href={`/products/${product.slug}`}
        onClick={onNavigate}
        className={`shrink-0 overflow-hidden rounded-lg bg-[#F8FAFC] ${
          compact ? "h-16 w-16" : "h-20 w-20"
        }`}
      >
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <Link
            href={`/products/${product.slug}`}
            onClick={onNavigate}
            className="line-clamp-1 text-xs font-semibold text-[#09090B] hover:underline"
          >
            {product.name}
          </Link>
          <div className="mt-0.5 flex items-center gap-2">
            <Rating rating={product.rating} showCount={false} />
            <span className="text-[11px] text-zinc-500">• {product.brand}</span>
          </div>
          {reason && (
            <p className="mt-1 line-clamp-2 flex items-start gap-1 text-[11px] leading-snug text-zinc-600">
              <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-[#09090B]" />
              <span>{reason}</span>
            </p>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#09090B] tabular-nums">
            {formatINR(product.price)}
          </span>
          <button
            type="button"
            onClick={() => addToCart(product)}
            className="inline-flex h-7 items-center gap-1 bg-[#09090B] px-2.5 text-[11px] font-medium text-white transition-colors hover:bg-zinc-800 cursor-pointer"
          >
            <ShoppingBag className="h-3 w-3" />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
