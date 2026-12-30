"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { Product } from "@/types";
import { useCms } from "@/context/CmsContext";
import { EditableText } from "@/components/cms/EditableText";
import { Button } from "@/components/ui/Button";

interface ShowcasePick {
  productId: string;
  shortLabel: string;
  headline: string;
}

const SHOWCASE_PICKS: ShowcasePick[] = [
  {
    productId: "prod-watch-chronos",
    shortLabel: "Chronos Watch",
    headline: "Shopping Smarter Starts Here.",
  },
  {
    productId: "prod-headphones-aether",
    shortLabel: "ANC Headphones",
    headline: "Studio Sound. Zero Noise.",
  },
  {
    productId: "prod-shoes-aerostride",
    shortLabel: "AeroStride Knit",
    headline: "Engineered for Every Mile.",
  },
  {
    productId: "prod-backpack-kanso",
    shortLabel: '16" Waterproof Pack',
    headline: "Minimal Design. Daily Clarity.",
  },
];

export function HeroShowcase({ products }: { products: Product[] }) {
  const { storefront, updateStorefront, isAdminAuthed, editMode } = useCms();
  const canEdit = isAdminAuthed && editMode;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [selectedId, setSelectedId] = useState<string>(SHOWCASE_PICKS[0].productId);
  const [isPaused, setIsPaused] = useState(false);

  const pickItems = useMemo(() => {
    return SHOWCASE_PICKS.map((pick) => {
      const product = products.find((p) => p.id === pick.productId);
      return product ? { ...pick, product } : null;
    }).filter((item): item is ShowcasePick & { product: Product } => Boolean(item));
  }, [products]);

  const activeItem =
    pickItems.find((item) => item.productId === selectedId) ?? pickItems[0] ?? null;

  // Sync featured item spotlight automatically with flash-fade cadence unless paused
  useEffect(() => {
    if (isPaused || pickItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setSelectedId((prev) => {
        const idx = pickItems.findIndex((item) => item.productId === prev);
        const next = pickItems[(idx + 1) % pickItems.length];
        return next ? next.productId : prev;
      });
    }, 3300);
    return () => window.clearInterval(timer);
  }, [isPaused, pickItems]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (isPaused) {
      vid.pause();
    } else {
      vid.play().catch(() => {});
    }
  }, [isPaused]);

  return (
    <section
      aria-label="Featured Storefront Video Banner"
      className="w-full bg-black"
    >
      <div className="relative min-h-[560px] w-full overflow-hidden bg-black sm:min-h-[650px] lg:min-h-[750px]">
        {/* Crisp Full-Width 1080p Flash-Transition Lookbook Video (No Dimming Filter) */}
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          poster="/images/hero-showcase.jpg"
          aria-label="ShopSense studio product lookbook video"
          className="absolute inset-0 h-full w-full object-cover object-center"
        >
          <source src="/videos/hero-reel.mp4" type="video/mp4" />
        </video>

        {/* Subtle Dark Tint Above Video + Bottom Gradient Scrim for Crisp Text Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black/30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
        />

        {/* Top-Right Minimal Video Play/Pause Control */}
        <div className="absolute right-5 top-5 z-20 sm:right-8 lg:right-14">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? "Play lookbook video" : "Pause lookbook video"}
            className="flex h-10 w-10 items-center justify-center border border-white/30 bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black cursor-pointer"
          >
            {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        </div>

        {/* Bottom Overlay Bar Inside Wide 1620px Container */}
        <div className="relative z-10 mx-auto flex min-h-[540px] max-w-[1620px] flex-col justify-end gap-6 px-4 pb-10 sm:min-h-[650px] sm:px-8 sm:pb-12 lg:min-h-[750px] lg:flex-row lg:items-end lg:justify-between lg:px-14">
          {/* Bottom-Left Kinetic Main Heading + CTAs */}
          <div className="w-full min-w-0 max-w-4xl space-y-5 sm:space-y-6">
            {activeItem && (
              <h1
                key={`hero-h1-${activeItem.productId}`}
                className="flex flex-wrap gap-x-2.5 gap-y-1 font-display text-[34px] font-bold leading-[1.08] tracking-[-0.035em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:gap-x-3.5 sm:text-6xl lg:text-[74px] lg:leading-[1.01]"
              >
                {activeItem.productId === SHOWCASE_PICKS[0].productId && canEdit ? (
                  <span className="ss-word-rise ss-grad-text-dark">
                    <EditableText
                      value={storefront.heroTitle}
                      onSave={(val) => updateStorefront({ heroTitle: val })}
                      lightSurface
                    />
                  </span>
                ) : (
                  (activeItem.productId === SHOWCASE_PICKS[0].productId
                    ? storefront.heroTitle
                    : activeItem.headline
                  )
                    .split(" ")
                    .map((word, idx) => (
                      <span
                        key={`${activeItem.productId}-w-${idx}`}
                        style={{ animationDelay: `${idx * 75}ms` }}
                        className="ss-word-rise ss-grad-text-dark"
                      >
                        {word}
                      </span>
                    ))
                )}
              </h1>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/shop">
                <Button
                  variant="accent"
                  size="lg"
                  className="ss-grad-btn !border-0 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-lg shadow-black/40 hover:from-cyan-400 hover:to-indigo-500"
                >
                  <EditableText
                    value={storefront.heroPrimaryCta}
                    onSave={(val) => updateStorefront({ heroPrimaryCta: val })}
                    lightSurface
                  />
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link
                href="/about"
                className="inline-flex h-12 items-center gap-1.5 border border-white/35 bg-black/55 px-5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-white hover:bg-white/15"
              >
                Read more
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Bottom-Right Flash-Fade Product Switcher (No Price, No Slide Scroll) */}
          {activeItem && (
            <div className="w-full max-w-sm space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {pickItems.map((pick) => {
                  const selected = pick.productId === activeItem.productId;
                  return (
                    <button
                      key={pick.productId}
                      type="button"
                      onClick={() => setSelectedId(pick.productId)}
                      className={`px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md transition-all cursor-pointer ${
                        selected
                          ? "bg-white text-black"
                          : "border border-white/25 bg-black/55 text-zinc-200 hover:border-white"
                      }`}
                    >
                      {pick.shortLabel}
                    </button>
                  );
                })}
              </div>

              <Link
                key={activeItem.product.id}
                href={`/products/${activeItem.product.slug}`}
                className="ss-anim-title group flex items-center gap-3 border border-white/25 bg-black/80 p-3 text-white backdrop-blur-xl transition-colors hover:border-white"
              >
                <img
                  src={activeItem.product.image}
                  alt={activeItem.product.name}
                  className="h-12 w-12 shrink-0 object-cover border border-white/15 bg-zinc-900"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                    {activeItem.product.brand}
                  </p>
                  <p className="truncate text-sm font-semibold text-white">
                    {activeItem.product.name}
                  </p>
                </div>
                <span className="shrink-0 bg-white px-2.5 py-1.5 text-xs font-semibold text-black group-hover:bg-zinc-200">
                  View →
                </span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
