"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, Heart, ShoppingBag, Sparkles } from "lucide-react";
import { Product } from "@/types";
import { useStore } from "@/context/StoreContext";
import { Badge } from "@/components/ui/Badge";
import { Rating } from "@/components/ui/Rating";
import { Price } from "@/components/ui/Price";
import { getDiscountPercent } from "@/lib/format";

export function ProductCard({
  product,
  showAiReason = false,
  dark = false,
  minimal = false,
}: {
  product: Product;
  showAiReason?: boolean;
  dark?: boolean;
  minimal?: boolean;
}) {
  const { addToCart, toggleWishlist, isWishlisted, openQuickView, openAiWithPrompt } =
    useStore();
  const wishlisted = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stockStatus === "out_of_stock";

  const images = product.gallery.length > 0 ? product.gallery : [product.image];
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name ?? "");

  const handleImageScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    if (images.length <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.999, (e.clientX - rect.left) / rect.width));
    const nextIdx = Math.floor(ratio * images.length);
    if (nextIdx !== activeImageIdx) {
      setActiveImageIdx(nextIdx);
    }
  };

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 ${
        dark
          ? "border-white/12 bg-[#111113] text-white hover:border-white/40 hover:bg-[#16161A] hover:shadow-2xl hover:shadow-black/60"
          : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:shadow-lg hover:shadow-slate-900/5"
      }`}
    >
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden ${
          dark ? "bg-zinc-900" : "bg-[#F8FAFC]"
        }`}
        onMouseMove={handleImageScrub}
        onMouseLeave={() => setActiveImageIdx(0)}
      >
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={images[activeImageIdx] ?? product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        </Link>

        {/* Status & Discount Badges */}
        {!minimal && (
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
            {discount > 0 && (
              <span className="inline-flex items-center rounded-full border border-white/20 bg-black/85 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-xs">
                -{discount}%
              </span>
            )}
            {product.stockStatus === "in_stock" && (
              <Badge
                variant="success"
                className={dark ? "!border-white/20 !bg-black/75 !text-zinc-200 backdrop-blur-xs" : ""}
              >
                In Stock
              </Badge>
            )}
            {product.stockStatus === "low_stock" && (
              <Badge variant="warning">Only {product.stockCount} left</Badge>
            )}
            {outOfStock && <Badge variant="danger">Out of Stock</Badge>}
          </div>
        )}

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-xs transition-colors cursor-pointer ${
            dark
              ? wishlisted
                ? "border-white bg-white text-[#09090B]"
                : "border-white/20 bg-black/75 text-white hover:bg-white hover:text-[#09090B]"
              : wishlisted
              ? "border-rose-200 bg-white/95 text-rose-500"
              : "border-[#E2E8F0] bg-white/95 text-[#64748B] hover:text-[#0F172A]"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
        </button>

        {/* Interactive Image Action Pills (Quick View + Ask AI) */}
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 transition-all duration-200 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              openQuickView(product);
            }}
            className={
              dark
                ? "inline-flex h-8 items-center gap-1.5 rounded-full border border-white/25 bg-black/85 px-3 text-[11px] font-semibold text-white shadow-sm backdrop-blur-xs transition-colors hover:bg-white hover:text-[#09090B] cursor-pointer"
                : "inline-flex h-8 items-center gap-1.5 border border-zinc-200 bg-white/95 px-3 text-[11px] font-semibold text-[#09090B] shadow-sm backdrop-blur-xs transition-colors hover:border-[#09090B] hover:bg-[#09090B] hover:text-white cursor-pointer"
            }
          >
            <Eye className="h-3.5 w-3.5" />
            Quick View
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              openAiWithPrompt(
                `Should I buy ${product.name}? Compare its pros, cons, and INR value.`
              );
            }}
            className={
              dark
                ? "inline-flex h-8 items-center gap-1 border border-white bg-white px-2.5 text-[11px] font-semibold text-[#09090B] shadow-sm transition-colors hover:bg-zinc-200 cursor-pointer"
                : "inline-flex h-8 items-center gap-1 border border-[#09090B] bg-[#09090B] px-2.5 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-zinc-800 cursor-pointer"
            }
          >
            <Sparkles className="h-3 w-3" />
            Guide
          </button>
        </div>

        {/* Multi-angle Image Indicator Dots */}
        {images.length > 1 && (
          <div className="absolute inset-x-0 bottom-1.5 flex justify-center gap-1 pointer-events-none sm:bottom-12">
            {images.map((img, idx) => (
              <span
                key={`${img}-${idx}`}
                className={`h-1 rounded-full transition-all ${
                  activeImageIdx === idx
                    ? "w-4 bg-white shadow-xs"
                    : "w-1.5 bg-white/60"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[11px] font-semibold uppercase tracking-wider ${
              dark ? "text-zinc-300" : "text-zinc-500"
            }`}
          >
            {product.categoryLabel}
          </span>
          <span
            className={`text-[11px] font-medium ${
              dark ? "text-zinc-400" : "text-zinc-500"
            }`}
          >
            {product.brand}
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className={`mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug transition-colors ${
            dark
              ? "text-white hover:text-zinc-300"
              : "text-[#09090B] hover:underline"
          }`}
        >
          {product.name}
        </Link>

        {!minimal && (
          <div className="mt-2 flex items-center justify-between gap-2">
            <Rating rating={product.rating} reviewCount={product.reviewCount} dark={dark} />

            {/* Interactive Color Swatches */}
            {product.colors.length > 0 && (
              <div className="flex items-center gap-1" aria-label="Color options">
                {product.colors.slice(0, 4).map((color, idx) => {
                  const isSelected = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      title={color.name}
                      aria-label={`Select color ${color.name}`}
                      onClick={() => {
                        setSelectedColor(color.name);
                        if (images.length > 1) {
                          setActiveImageIdx(idx % images.length);
                        }
                      }}
                      className={`h-4 w-4 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
                        dark
                          ? isSelected
                            ? "border-white ring-2 ring-white/40"
                            : "border-white/30"
                          : isSelected
                          ? "border-[#09090B] ring-2 ring-black/25"
                          : "border-black/20"
                      }`}
                      style={{ backgroundColor: color.hex }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {showAiReason && (
          <div
            className={`mt-3 flex items-start gap-2 border px-3 py-2 ${
              dark
                ? "border-white/15 bg-white/6"
                : "border-zinc-200 bg-zinc-50"
            }`}
          >
            <Sparkles
              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                dark ? "text-white" : "text-[#09090B]"
              }`}
            />
            <p
              className={`text-xs leading-relaxed ${
                dark ? "text-zinc-300" : "text-zinc-700"
              }`}
            >
              {product.aiReason}
            </p>
          </div>
        )}

        {minimal ? (
          <div
            className={`mt-auto pt-3 flex items-center justify-between gap-3 border-t ${
              dark ? "border-white/10" : "border-zinc-100"
            }`}
          >
            <span
              className={`text-xs line-clamp-1 ${
                dark ? "text-zinc-400" : "text-zinc-500"
              }`}
            >
              {product.shortDescription}
            </span>
            <Link
              href={`/products/${product.slug}`}
              className={`shrink-0 text-xs font-semibold underline underline-offset-4 ${
                dark
                  ? "text-white hover:text-zinc-300"
                  : "text-[#09090B] hover:text-zinc-600"
              }`}
            >
              View →
            </Link>
          </div>
        ) : (
          <div
            className={`mt-auto pt-4 flex items-end justify-between gap-3 border-t ${
              dark ? "border-white/10" : "border-zinc-100"
            }`}
          >
            <Price
              price={product.price}
              originalPrice={product.originalPrice}
              showDiscount={false}
              dark={dark}
            />
            <button
              type="button"
              disabled={outOfStock}
              onClick={() =>
                addToCart(product, {
                  color: selectedColor || product.colors[0]?.name,
                  openDrawer: true,
                })
              }
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 px-3.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed cursor-pointer ${
                dark
                  ? "bg-white text-[#09090B] hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-500"
                  : "bg-[#09090B] text-white hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-500"
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              {outOfStock ? "Sold Out" : "Add"}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
