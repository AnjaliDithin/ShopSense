"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Truck,
} from "lucide-react";
import { Product } from "@/types";
import { useStore } from "@/context/StoreContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { Rating } from "@/components/ui/Rating";
import { ProductCard } from "@/components/shop/ProductCard";
import { InteractiveProductGallery } from "@/components/product/InteractiveProductGallery";

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted, openAiWithPrompt } = useStore();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name ?? "");
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState("560038");
  const [pincodeChecked, setPincodeChecked] = useState(true);

  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stockStatus === "out_of_stock";

  const handleBuyNow = () => {
    addToCart(product, {
      quantity,
      color: selectedColor,
      size: selectedSize,
      openDrawer: false,
    });
    router.push("/checkout");
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
        <Link href="/" className="hover:text-[#09090B]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-[#09090B]">
          Shop
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/shop?category=${product.category}`} className="hover:text-[#09090B]">
          {product.categoryLabel}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#0F172A]">{product.name}</span>
      </nav>

      {/* Main Product Split */}
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Interactive Image Gallery */}
        <div className="lg:col-span-6">
          <InteractiveProductGallery
            images={product.gallery.length > 0 ? product.gallery : [product.image]}
            productName={product.name}
            selectedIndex={selectedImage}
            onSelectIndex={setSelectedImage}
            specs={product.specs}
            aiPros={product.aiReviewSummary.pros}
            aspectClass="aspect-square"
            enableLightbox
          />
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">{product.brand}</Badge>
              {product.stockStatus === "in_stock" && (
                <Badge variant="success">In Stock ({product.stockCount} available)</Badge>
              )}
              {product.stockStatus === "low_stock" && (
                <Badge variant="warning">Only {product.stockCount} left</Badge>
              )}
              {outOfStock && <Badge variant="danger">Out of Stock</Badge>}
            </div>

            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-2.5 flex items-center gap-4">
              <Rating rating={product.rating} reviewCount={product.reviewCount} size="md" />
              <a
                href="#reviews"
                className="text-xs font-medium text-[#09090B] hover:underline"
              >
                Read AI Review Summary
              </a>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#475569] sm:text-base">
              {product.description}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-1">
            <Price price={product.price} originalPrice={product.originalPrice} size="lg" />
            <p className="text-xs text-[#64748B]">
              Inclusive of all taxes • Eligible for GST business invoice
            </p>
          </div>

          {/* Color Selector */}
          {product.colors.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                Color: <span className="font-normal text-[#64748B]">{selectedColor}</span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {product.colors.map((color, idx) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => {
                      setSelectedColor(color.name);
                      if (product.gallery.length > 1) {
                        setSelectedImage(idx % product.gallery.length);
                      }
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer ${
                      selectedColor === color.name
                        ? "border-[#09090B] bg-[#F4F4F5] text-[#0F172A]"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                Size: <span className="font-normal text-[#64748B]">{selectedSize}</span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`h-10 min-w-12 rounded-xl border px-3.5 text-xs font-semibold transition-all cursor-pointer ${
                      selectedSize === size
                        ? "border-[#09090B] bg-[#09090B] text-white"
                        : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#CBD5E1]"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & CTAs */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex h-12 items-center justify-between rounded-xl border border-[#E2E8F0] bg-white px-2 sm:w-32">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-sm font-semibold tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                aria-label="Increase quantity"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              variant="primary"
              size="lg"
              disabled={outOfStock}
              onClick={() =>
                addToCart(product, {
                  quantity,
                  color: selectedColor,
                  size: selectedSize,
                  openDrawer: true,
                })
              }
              className="flex-1"
            >
              <ShoppingBag className="h-4 w-4" />
              {outOfStock ? "Currently Out of Stock" : "Add to Cart"}
            </Button>

            <Button
              variant="accent"
              size="lg"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="flex-1"
            >
              Buy Now
            </Button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border bg-white transition-colors cursor-pointer ${
                wishlisted
                  ? "border-rose-200 text-rose-500"
                  : "border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Heart className={`h-5 w-5 ${wishlisted ? "fill-rose-500" : ""}`} />
            </button>
          </div>

          {/* Delivery Information */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-[#0F172A]">
                <Truck className="h-4 w-4 text-[#09090B]" />
                Delivery &amp; Pincode Check
              </div>
              <button
                type="button"
                onClick={() =>
                  openAiWithPrompt(`Compare ${product.name} with alternatives`)
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#09090B] hover:underline cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI about this item
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => {
                  setPincode(e.target.value.replace(/\D/g, ""));
                  setPincodeChecked(false);
                }}
                placeholder="Enter 6-digit PIN"
                className="h-10 w-40 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm tabular-nums focus:border-[#09090B] focus:bg-white focus:outline-none"
              />
              <Button
                variant="outline"
                size="sm"
                className="h-10"
                onClick={() => setPincodeChecked(true)}
              >
                Check
              </Button>
            </div>

            {pincodeChecked && pincode.length === 6 && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#16A34A]">
                <Check className="h-4 w-4" />
                {product.deliveryEstimate} to {pincode}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 border-t border-[#F1F5F9] pt-3 text-xs text-[#64748B]">
              <div className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-[#0F172A]" />
                7-Day Easy Replacement
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#0F172A]" />
                100% Authentic Warranty
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications + AI Review Summary */}
      <div id="reviews" className="mt-14 grid gap-8 lg:grid-cols-12">
        {/* Specifications */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            Product Specifications
          </h2>
          <dl className="mt-4 divide-y divide-[#F1F5F9]">
            {product.specs.map((spec) => (
              <div key={spec.label} className="flex justify-between gap-4 py-3 text-sm">
                <dt className="text-[#64748B]">{spec.label}</dt>
                <dd className="text-right font-medium text-[#0F172A]">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* AI Review Summary */}
        <div className="lg:col-span-7 rounded-2xl border border-[#D4D4D8] bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#09090B]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  AI Review Summary
                </h2>
                <p className="text-xs text-[#64748B]">
                  Synthesized from {product.reviewCount.toLocaleString("en-IN")} verified buyer reviews
                </p>
              </div>
            </div>
            <Badge variant="success">
              {product.aiReviewSummary.sentimentPercent}% Positive •{" "}
              {product.aiReviewSummary.sentimentLabel}
            </Badge>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#0F172A]">
            {product.aiReviewSummary.summary}
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4]/60 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#16A34A]">
                <ThumbsUp className="h-3.5 w-3.5" />
                Pros
              </div>
              <ul className="mt-2.5 space-y-2">
                {product.aiReviewSummary.pros.map((pro) => (
                  <li key={pro} className="flex items-start gap-2 text-xs text-[#0F172A]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                <ThumbsDown className="h-3.5 w-3.5" />
                Cons
              </div>
              <ul className="mt-2.5 space-y-2">
                {product.aiReviewSummary.cons.map((con) => (
                  <li key={con} className="flex items-start gap-2 text-xs text-[#475569]">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#94A3B8]" />
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Individual Customer Reviews */}
          {product.reviews.length > 0 && (
            <div className="mt-6 space-y-3 border-t border-[#F1F5F9] pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Recent Verified Reviews
              </h3>
              {product.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Rating rating={rev.rating} showCount={false} />
                      <span className="text-xs font-semibold text-[#0F172A]">
                        {rev.title}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#64748B]">{rev.date}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                    {rev.comment}
                  </p>
                  <p className="mt-2 text-[11px] font-medium text-[#64748B]">
                    {rev.author} • {rev.city}{" "}
                    {rev.verified && (
                      <span className="text-[#16A34A]">• Verified Buyer</span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-16">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
              Related Products
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Curated alternatives and companions selected by ShopSense AI.
            </p>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-[#09090B] hover:underline">
            View all →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {relatedProducts.map((rel) => (
            <ProductCard key={rel.id} product={rel} />
          ))}
        </div>
      </section>
    </div>
  );
}
