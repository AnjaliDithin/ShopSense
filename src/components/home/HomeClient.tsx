"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Star } from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { Product } from "@/types";
import { runAiSmartSearch, SmartSearchResult } from "@/lib/ai-search";
import { useStore } from "@/context/StoreContext";
import { useCms } from "@/context/CmsContext";
import { Button } from "@/components/ui/Button";
import { SearchBar } from "@/components/shop/SearchBar";
import { CategoryCard } from "@/components/shop/CategoryCard";
import { ProductCard } from "@/components/shop/ProductCard";
import { EditableText } from "@/components/cms/EditableText";
import { HeroShowcase } from "@/components/home/HeroShowcase";
import { FeaturedShowcase } from "@/components/home/FeaturedShowcase";

const MARQUEE_ITEMS = [
  "CURATED ESSENTIALS",
  "STUDIO AUDIO",
  "PERFORMANCE FOOTWEAR",
  "DAILY CARRY",
  "ARCHITECTURAL WORKSPACE",
  "24H METRO DISPATCH",
];

export function HomeClient({
  initialProducts = PRODUCTS,
}: {
  initialProducts?: Product[];
}) {
  const router = useRouter();
  const { openAiWithPrompt } = useStore();
  const { storefront, updateStorefront } = useCms();
  const [searchPreview, setSearchPreview] = useState<{
    query: string;
    result: SmartSearchResult;
  } | null>(null);

  const featuredProducts = initialProducts.filter((p) => p.featured).slice(0, 8);

  const handleSmartSearch = (query: string) => {
    if (!query) {
      router.push("/shop");
      return;
    }
    const result = runAiSmartSearch(query, initialProducts);
    setSearchPreview({ query, result });
  };

  return (
    <div className="bg-white text-[#09090B]">
      {/* Band 1 (BLACK): Large Scrollable Video & Interactive Home Banner */}
      <HeroShowcase products={initialProducts} />

      {/* Kinetic Monochrome Marquee Ticker */}
      <div className="w-full overflow-hidden border-y border-zinc-200 bg-black py-3 text-white">
        <div className="flex w-max flex-nowrap items-center ss-marquee-track text-xs font-semibold uppercase tracking-[0.22em]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 flex-nowrap items-center gap-8 pr-8 whitespace-nowrap">
              {MARQUEE_ITEMS.map((item) => (
                <span key={`${dup}-${item}`} className="inline-flex shrink-0 items-center gap-8 whitespace-nowrap">
                  <span>{item}</span>
                  <span className="h-1.5 w-1.5 shrink-0 bg-white" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Band 2 (LIGHT GLOBAL GRADIENT): Visible Section Headings + Search + Category Cards */}
      <section className="ss-grad-light py-16 sm:py-24">
        <div className="mx-auto max-w-[1620px] space-y-20 px-5 sm:px-8 lg:px-14">
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <h2 className="ss-anim-title font-display text-4xl font-bold tracking-[-0.035em] sm:text-5xl lg:text-[56px] lg:leading-[1.04]">
                <span className="ss-grad-text-light">
                  <EditableText
                    value={storefront.aiSearchTitle}
                    onSave={(val) => updateStorefront({ aiSearchTitle: val })}
                  />
                </span>
              </h2>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#09090B] underline underline-offset-4 hover:text-zinc-600"
              >
                All products &amp; prices
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <SearchBar
              variant="ai"
              placeholder={storefront.aiSearchPlaceholder}
              onSearch={handleSmartSearch}
              onAskAi={(q) => openAiWithPrompt(q)}
            />

            {searchPreview && (
              <div className="mt-6 border border-zinc-200 bg-[#F8FAFC] p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#09090B]">
                      Search Results for &ldquo;{searchPreview.query}&rdquo;
                    </p>
                    <p className="mt-1 text-sm text-zinc-600">
                      {searchPreview.result.summary}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link href={`/shop?q=${encodeURIComponent(searchPreview.query)}`}>
                      <Button variant="outline" size="sm">
                        Open in Shop
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSearchPreview(null)}
                    >
                      Clear
                    </Button>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {searchPreview.result.products.map((product) => (
                    <ProductCard key={product.id} product={product} minimal />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Shop by Category — Clean Cards Only */}
          <div>
            <div className="flex items-end justify-between gap-4">
              <h2 className="ss-anim-title font-display text-4xl font-bold tracking-[-0.035em] sm:text-5xl lg:text-[56px] lg:leading-[1.04]">
                <span className="ss-grad-text-light">
                  <EditableText
                    value={storefront.categoryTitle}
                    onSave={(val) => updateStorefront({ categoryTitle: val })}
                  />
                </span>
              </h2>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#09090B] underline underline-offset-4 hover:text-zinc-600"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {CATEGORIES.map((category) => (
                <CategoryCard key={category.slug} category={category} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 3 (BLACK): Featured Products — Video & Interactive Spotlight (No Prices) */}
      <FeaturedShowcase products={featuredProducts} />

      {/* Band 4 (LIGHT GLOBAL GRADIENT): Concise Brand Story & Reviews with Read More */}
      <section className="ss-grad-light py-16 sm:py-24">
        <div className="mx-auto max-w-[1620px] space-y-20 px-5 sm:px-8 lg:px-14">
          <div className="flex flex-col justify-between gap-8 border border-zinc-300 bg-white/90 p-8 shadow-sm backdrop-blur-md sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-3xl">
              <h2 className="ss-anim-title font-display text-3xl font-bold tracking-[-0.035em] sm:text-5xl lg:text-[52px] lg:leading-[1.05]">
                <span className="ss-grad-text-light">
                  <EditableText
                    value={storefront.promoTitle}
                    onSave={(val) => updateStorefront({ promoTitle: val })}
                  />
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link href="/shop?deals=true">
                <Button variant="primary" size="lg" className="ss-grad-btn !border-0 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white hover:from-cyan-400 hover:to-indigo-500">
                  <EditableText
                    value={storefront.promoCta}
                    onSave={(val) => updateStorefront({ promoCta: val })}
                    lightSurface
                  />
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/about">
                <Button variant="outline" size="lg">
                  Our Story
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Concise Customer Reviews */}
          <div>
            <div className="flex items-end justify-between gap-4">
              <h2 className="ss-anim-title font-display text-4xl font-bold tracking-[-0.035em] sm:text-5xl lg:text-[54px] lg:leading-[1.04]">
                <span className="ss-grad-text-light">
                    <EditableText
                      value={storefront.reviewsTitle}
                      onSave={(val) => updateStorefront({ reviewsTitle: val })}
                    />
                  </span>
                </h2>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#09090B] underline underline-offset-4 hover:text-zinc-600"
              >
                Read more reviews
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {storefront.testimonials.map((t, index) => (
                <div
                  key={t.id}
                  className="flex flex-col justify-between border border-zinc-200 bg-white p-6 transition-colors hover:border-[#09090B]"
                >
                  <div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-[#09090B] text-[#09090B]"
                        />
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-zinc-700 line-clamp-3">
                      <EditableText
                        value={t.quote}
                        onSave={(val) => {
                          const nextTestimonials = storefront.testimonials.map((item, idx) =>
                            idx === index ? { ...item, quote: val } : item
                          );
                          return updateStorefront({ testimonials: nextTestimonials });
                        }}
                      />
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3.5">
                    <div>
                      <p className="text-sm font-semibold text-[#09090B]">{t.name}</p>
                      <p className="text-xs text-zinc-500">{t.product}</p>
                    </div>
                    <Link
                      href="/shop"
                      className="text-xs font-semibold text-[#09090B] hover:underline"
                    >
                      Read more →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
