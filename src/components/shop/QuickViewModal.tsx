"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  Heart,
  ShoppingBag,
  Sparkles,
  ThumbsUp,
} from "lucide-react";
import { Product } from "@/types";
import { useStore } from "@/context/StoreContext";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { Rating } from "@/components/ui/Rating";
import { InteractiveProductGallery } from "@/components/product/InteractiveProductGallery";

export function QuickViewModal({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted, openAiWithPrompt } = useStore();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product?.colors[0]?.name ?? "");
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] ?? "");

  if (!product) return null;

  const images = product.gallery.length > 0 ? product.gallery : [product.image];
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stockStatus === "out_of_stock";

  const handleSelectColor = (colorName: string, colorIdx: number) => {
    setSelectedColor(colorName);
    if (images.length > 1) {
      setSelectedImage(colorIdx % images.length);
    }
  };

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title={product.name}
      subtitle={`${product.brand} • ${product.categoryLabel}`}
      maxWidth="max-w-4xl"
    >
      <div className="grid max-h-[76vh] gap-6 overflow-y-auto pr-1 md:grid-cols-12">
        <div className="md:col-span-6">
          <InteractiveProductGallery
            images={images}
            productName={product.name}
            selectedIndex={selectedImage}
            onSelectIndex={setSelectedImage}
            specs={product.specs}
            aiPros={product.aiReviewSummary.pros}
            aspectClass="aspect-[4/3]"
            enableLightbox={false}
          />
        </div>

        <div className="flex flex-col space-y-4 md:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            {product.stockStatus === "in_stock" && (
              <Badge variant="success">In Stock ({product.stockCount} left)</Badge>
            )}
            {product.stockStatus === "low_stock" && (
              <Badge variant="warning">Only {product.stockCount} left</Badge>
            )}
            {outOfStock && <Badge variant="danger">Out of Stock</Badge>}
            <Badge variant="accent">
              {product.aiReviewSummary.sentimentPercent}% Positive AI Pulse
            </Badge>
          </div>

          <Rating rating={product.rating} reviewCount={product.reviewCount} />

          <Price price={product.price} originalPrice={product.originalPrice} size="lg" />

          <p className="text-sm leading-relaxed text-[#475569]">{product.shortDescription}</p>

          {/* Interactive Color Swatches */}
          {product.colors.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Color: <span className="text-[#0F172A]">{selectedColor}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.colors.map((color, idx) => {
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => handleSelectColor(color.name, idx)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? "border-[#09090B] bg-[#F4F4F5] text-[#09090B] ring-2 ring-[#09090B]/20"
                          : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: color.hex }}
                      />
                      {color.name}
                      {active && <Check className="h-3 w-3 text-[#09090B]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Size: <span className="text-[#0F172A]">{selectedSize}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "border-[#09090B] bg-[#09090B] text-white"
                          : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#CBD5E1]"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* AI Highlight */}
          {product.aiReviewSummary.pros[0] && (
            <div className="rounded-xl border border-[#E4E4E7] bg-[#F4F4F5]/70 p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#09090B]">
                <ThumbsUp className="h-3.5 w-3.5 text-[#09090B]" />
                Top AI Verified Highlight
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                {product.aiReviewSummary.pros[0]}
              </p>
            </div>
          )}

          <div className="mt-auto space-y-2.5 pt-2">
            <div className="flex gap-2.5">
              <Button
                variant="primary"
                className="flex-1"
                disabled={outOfStock}
                onClick={() => {
                  addToCart(product, {
                    color: selectedColor,
                    size: selectedSize,
                    openDrawer: true,
                  });
                  onClose();
                }}
              >
                <ShoppingBag className="h-4 w-4" />
                {outOfStock ? "Out of Stock" : "Add to Cart"}
              </Button>
              <Button
                variant="accent"
                disabled={outOfStock}
                onClick={() => {
                  addToCart(product, {
                    color: selectedColor,
                    size: selectedSize,
                    openDrawer: false,
                  });
                  onClose();
                  router.push("/checkout");
                }}
              >
                Buy Now
              </Button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                  wishlisted
                    ? "border-rose-200 bg-rose-50 text-rose-500"
                    : "border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-500" : ""}`} />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openAiWithPrompt(
                    `Is ${product.name} worth buying? Summarize pros, cons, and best alternatives.`
                  );
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#09090B] hover:underline cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI about this product
              </button>
              <Link
                href={`/products/${product.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] hover:text-[#09090B]"
              >
                Full Details
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
