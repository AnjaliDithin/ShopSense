"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  Film,
  Heart,
  Image as ImageIcon,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { Product } from "@/types";
import { useStore } from "@/context/StoreContext";
import { useCms } from "@/context/CmsContext";
import { EditableText } from "@/components/cms/EditableText";
import { ProductCard } from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/Button";

export function FeaturedShowcase({ products }: { products: Product[] }) {
  const { toggleWishlist, isWishlisted, openQuickView, openAiWithPrompt } =
    useStore();
  const { storefront, updateStorefront } = useCms();

  const stripRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    scrollLeft: number;
  }>({ active: false, startX: 0, scrollLeft: 0 });

  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of products) {
      if (!seen.has(p.category)) {
        seen.set(p.category, p.categoryLabel);
      }
    }
    return [
      { slug: "all", label: "All Featured" },
      ...Array.from(seen.entries()).map(([slug, label]) => ({ slug, label })),
    ];
  }, [products]);

  const [activeCategory, setActiveCategory] = useState("all");
  const filteredProducts = useMemo(() => {
    if (activeCategory === "all") return products;
    return products.filter((p) => p.category === activeCategory);
  }, [products, activeCategory]);

  const [spotlightProductId, setSpotlightProductId] = useState<string>(
    products[0]?.id ?? ""
  );
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [mediaMode, setMediaMode] = useState<"video" | "photo">("video");
  const [motionPlaying, setMotionPlaying] = useState(true);
  const [cursorGlow, setCursorGlow] = useState<{ x: number; y: number } | null>(
    null
  );

  const activeProduct = useMemo(() => {
    return (
      filteredProducts.find((p) => p.id === spotlightProductId) ??
      filteredProducts[0] ??
      products[0] ??
      null
    );
  }, [filteredProducts, spotlightProductId, products]);

  const activeIndex = useMemo(() => {
    if (!activeProduct) return 0;
    const idx = filteredProducts.findIndex((p) => p.id === activeProduct.id);
    return idx >= 0 ? idx : 0;
  }, [filteredProducts, activeProduct]);

  const selectSpotlightProduct = (product: Product, switchToPhoto = true) => {
    setSpotlightProductId(product.id);
    setActiveImageIndex(0);
    if (switchToPhoto) {
      setMediaMode("photo");
    }
  };

  const stepSpotlight = (delta: number) => {
    if (filteredProducts.length === 0) return;
    const nextIdx =
      (activeIndex + delta + filteredProducts.length) % filteredProducts.length;
    const next = filteredProducts[nextIdx];
    if (next) selectSpotlightProduct(next, true);
  };

  const togglePlayback = () => {
    const next = !motionPlaying;
    setMotionPlaying(next);
    const vid = videoRef.current;
    if (vid) {
      if (next) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    }
  };

  const scrollStripBy = (direction: -1 | 1) => {
    const el = stripRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const handleStripPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if ((e.target as HTMLElement).closest("button, a, input")) return;
    const el = stripRef.current;
    if (!el) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
    };
  };

  const handleStripPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || e.pointerType !== "mouse") return;
    const el = stripRef.current;
    if (!el) return;
    el.scrollLeft = dragRef.current.scrollLeft - (e.clientX - dragRef.current.startX);
  };

  const handleStripPointerUp = () => {
    dragRef.current.active = false;
  };

  if (!activeProduct) return null;

  const images =
    activeProduct.gallery.length > 0
      ? activeProduct.gallery
      : [activeProduct.image];
  const currentImage = images[activeImageIndex] ?? activeProduct.image;
  const wishlisted = isWishlisted(activeProduct.id);

  return (
    <section className="ss-grad-dark py-20 text-white sm:py-28">
      <div className="mx-auto max-w-[1620px] px-5 sm:px-8 lg:px-14 space-y-10">
        {/* Header + Category Tabs */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h2 className="ss-anim-title font-display text-4xl font-bold tracking-[-0.035em] sm:text-5xl lg:text-[58px] lg:leading-[1.04]">
              <span className="ss-grad-text-dark">
                <EditableText
                  value={storefront.featuredTitle}
                  onSave={(val) => updateStorefront({ featuredTitle: val })}
                  lightSurface
                />
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] py-0.5">
              {categories.map((cat) => {
                const selected = activeCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.slug);
                      const first =
                        cat.slug === "all"
                          ? products[0]
                          : products.find((p) => p.category === cat.slug);
                      if (first) selectSpotlightProduct(first, false);
                      stripRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                    }}
                    className={`shrink-0 px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      selected
                        ? "bg-white text-[#09090B] shadow-xs"
                        : "border border-white/15 bg-white/6 text-zinc-300 hover:border-white/50 hover:text-white"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <Link
              href="/shop"
              className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-white hover:underline sm:text-sm"
            >
              All products &amp; prices
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Large Interactive Featured Spotlight (Video Reel + Limited Details) */}
        <div
          className="relative overflow-hidden border border-white/15 bg-[#111113] text-white shadow-2xl shadow-black/70"
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setCursorGlow({
              x: ((e.clientX - rect.left) / rect.width) * 100,
              y: ((e.clientY - rect.top) / rect.height) * 100,
            });
          }}
          onPointerLeave={() => setCursorGlow(null)}
        >
          {cursorGlow && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
              style={{
                background: `radial-gradient(380px circle at ${cursorGlow.x}% ${cursorGlow.y}%, rgba(255, 255, 255, 0.12), transparent 70%)`,
              }}
            />
          )}

          <div className="relative z-20 grid lg:grid-cols-12">
            {/* Left: Video Reel / Gallery Visual */}
            <div className="relative min-w-0 lg:col-span-6 bg-zinc-900 min-h-[300px] sm:min-h-[420px] lg:min-h-[460px] overflow-hidden">
              {mediaMode === "video" ? (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  loop
                  playsInline
                  poster={currentImage}
                  aria-label="Featured studio products reel"
                  className="h-full w-full object-cover"
                >
                  <source src="/videos/featured-reel.mp4" type="video/mp4" />
                </video>
              ) : (
                <img
                  src={currentImage}
                  alt={activeProduct.name}
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25"
              />

              {/* Top-Left Video / Photos Switcher */}
              <div className="absolute left-4 top-4 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMediaMode("video")}
                  className={`inline-flex items-center gap-1.5 border px-3 py-1 text-xs font-semibold backdrop-blur-xs transition-colors cursor-pointer ${
                    mediaMode === "video"
                      ? "border-white bg-white text-[#09090B]"
                      : "border-white/25 bg-black/75 text-white hover:border-white"
                  }`}
                >
                  <Film className="h-3.5 w-3.5" />
                  Video Reel
                </button>
                <button
                  type="button"
                  onClick={() => setMediaMode("photo")}
                  className={`inline-flex items-center gap-1.5 border px-3 py-1 text-xs font-semibold backdrop-blur-xs transition-colors cursor-pointer ${
                    mediaMode === "photo"
                      ? "border-white bg-white text-[#09090B]"
                      : "border-white/25 bg-black/75 text-white hover:border-white"
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Photos
                </button>
              </div>

              {/* Top-Right Play/Pause + Wishlist */}
              <div className="absolute right-4 top-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlayback}
                  aria-label={motionPlaying ? "Pause showcase playback" : "Play showcase playback"}
                  className="flex h-10 w-10 items-center justify-center border border-white/25 bg-black/75 text-white backdrop-blur-xs transition-colors hover:bg-white hover:text-[#09090B] cursor-pointer"
                >
                  {motionPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(activeProduct.id)}
                  aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  className={`flex h-10 w-10 items-center justify-center border backdrop-blur-xs transition-colors cursor-pointer ${
                    wishlisted
                      ? "border-white bg-white text-[#09090B]"
                      : "border-white/25 bg-black/75 text-white hover:bg-white hover:text-[#09090B]"
                  }`}
                >
                  <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
                </button>
              </div>

              {/* Gallery Thumbnails Strip */}
              {images.length > 1 && (
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                    {images.map((img, idx) => (
                      <button
                        key={`${activeProduct.id}-gal-${idx}`}
                        type="button"
                        onClick={() => {
                          setMediaMode("photo");
                          setActiveImageIndex(idx);
                        }}
                        aria-label={`View angle ${idx + 1}`}
                        className={`h-12 w-14 shrink-0 overflow-hidden border-2 transition-all cursor-pointer ${
                          mediaMode === "photo" && activeImageIndex === idx
                            ? "border-white ring-2 ring-white/40 scale-105"
                            : "border-white/40 opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img src={img} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>

                  <span className="hidden sm:inline-flex border border-white/20 bg-black/80 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md tabular-nums">
                    {activeIndex + 1} / {filteredProducts.length}
                  </span>
                </div>
              )}
            </div>

            {/* Right: Limited Details + Animated Text + Navigation to Product Page */}
            <div className="min-w-0 lg:col-span-6 flex flex-col justify-between bg-[#09090B]/95 p-5 sm:p-8 lg:p-10">
              <div key={activeProduct.id} className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                      {activeProduct.categoryLabel}
                    </span>
                    <span className="text-xs font-medium text-zinc-400">
                      {activeProduct.brand}
                    </span>
                  </div>

                  {/* Prev / Next Featured Product */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => stepSpotlight(-1)}
                      aria-label="Previous featured product"
                      className="flex h-9 w-9 items-center justify-center border border-white/20 bg-white/8 text-white transition-colors hover:bg-white hover:text-[#09090B] cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepSpotlight(1)}
                      aria-label="Next featured product"
                      className="flex h-9 w-9 items-center justify-center border border-white/20 bg-white/8 text-white transition-colors hover:bg-white hover:text-[#09090B] cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <Link
                  href={`/products/${activeProduct.slug}`}
                  className="ss-anim-title block font-display text-3xl font-bold tracking-tight text-white hover:text-zinc-300 sm:text-4xl lg:text-[40px] lg:leading-[1.1]"
                >
                  {activeProduct.name}
                </Link>

                <p className="ss-anim-sub text-base leading-relaxed text-zinc-300 line-clamp-2 sm:text-lg">
                  {activeProduct.shortDescription}
                </p>
              </div>

              {/* Clean Action Row (No Price on Home) */}
              <div className="ss-anim-cta mt-8 flex flex-wrap items-center gap-2.5 border-t border-white/12 pt-6">
                <Link href={`/products/${activeProduct.slug}`} className="flex-1 sm:flex-initial">
                  <Button
                    variant="accent"
                    size="lg"
                    className="w-full !bg-white !text-[#09090B] !border-white hover:!bg-zinc-200"
                  >
                    View Details &amp; Price
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>

                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => openQuickView(activeProduct)}
                  className="!border-white/20 !bg-white/6 !text-white hover:!bg-white/15 hover:!border-white/50"
                >
                  <Eye className="h-4 w-4" />
                  Quick View
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  onClick={() =>
                    openAiWithPrompt(
                      `Analyze ${activeProduct.name}: pros, cons, and whether it fits daily use.`
                    )
                  }
                  className="!border-white/20 !bg-white/6 !text-white hover:!bg-white/15 hover:!border-white/50"
                >
                  <Sparkles className="h-4 w-4 text-white" />
                  Product Guide
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Horizontal Scrollable Minimal Featured Cards (No Prices on Home) */}
        <div className="space-y-3">
          <div className="flex items-center justify-end gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollStripBy(-1)}
                aria-label="Scroll featured products left"
                className="flex h-8 w-8 items-center justify-center border border-white/20 bg-[#111113] text-white transition-colors hover:border-white hover:bg-white hover:text-[#09090B] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollStripBy(1)}
                aria-label="Scroll featured products right"
                className="flex h-8 w-8 items-center justify-center border border-white/20 bg-[#111113] text-white transition-colors hover:border-white hover:bg-white hover:text-[#09090B] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={stripRef}
            onPointerDown={handleStripPointerDown}
            onPointerMove={handleStripPointerMove}
            onPointerUp={handleStripPointerUp}
            onPointerLeave={handleStripPointerUp}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] pb-1"
          >
            {filteredProducts.map((product) => {
              const isSpotlight = product.id === activeProduct.id;
              return (
                <div
                  key={product.id}
                  className={`w-[272px] sm:w-[296px] shrink-0 snap-start p-0.5 transition-all ${
                    isSpotlight ? "ring-2 ring-white" : ""
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between px-1">
                    <button
                      type="button"
                      onClick={() => selectSpotlightProduct(product, true)}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                        isSpotlight
                          ? "bg-white text-[#09090B]"
                          : "border border-white/20 bg-[#111113] text-zinc-300 hover:border-white hover:text-white"
                      }`}
                    >
                      <Sparkles className="h-3 w-3" />
                      {isSpotlight ? "In Spotlight" : "Preview Above"}
                    </button>
                    <Link
                      href={`/products/${product.slug}`}
                      className="text-[11px] font-medium text-zinc-400 hover:text-white"
                    >
                      Details →
                    </Link>
                  </div>
                  <ProductCard product={product} dark minimal />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
