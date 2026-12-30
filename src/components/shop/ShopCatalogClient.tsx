"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ChevronRight,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { parseMaxPrice } from "@/lib/ai-search";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { CategorySlug, Product } from "@/types";
import { ProductCard } from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { EmptyState } from "@/components/ui/EmptyState";
import { Select } from "@/components/ui/Input";

type SortOption = "ai" | "price-asc" | "price-desc" | "rating" | "discount";

const PAGE_SIZE = 6;

export function ShopCatalogClient() {
  const searchParams = useSearchParams();
  const initialCategory = (searchParams.get("category") as CategorySlug | null) ?? "all";
  const initialQuery = searchParams.get("q") ?? "";
  const initialDeals = searchParams.get("deals") === "true";

  const [catalog, setCatalog] = useState<Product[]>(PRODUCTS);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(
    () => parseMaxPrice(initialQuery) ?? 20000
  );
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [dealsOnly, setDealsOnly] = useState<boolean>(initialDeals);
  const [sortBy, setSortBy] = useState<SortOption>("ai");
  const [page, setPage] = useState<number>(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/products?limit=50")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: Product[] } | null) => {
        if (active && data?.items) {
          setCatalog(data.items);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const availableBrands = useMemo(
    () => Array.from(new Set(catalog.map((p) => p.brand))).sort(),
    [catalog]
  );

  const toggleBrand = (brand: string) => {
    setPage(1);
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedBrands([]);
    setMaxPrice(20000);
    setMinRating(0);
    setInStockOnly(false);
    setDealsOnly(false);
    setSortBy("ai");
    setPage(1);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const detectedBudget = q ? parseMaxPrice(q) : undefined;
    const effectiveMaxPrice = detectedBudget ? Math.min(maxPrice, detectedBudget) : maxPrice;

    const terms = q
      .replace(/[₹,?.!"]/g, " ")
      .split(/\s+/)
      .filter(
        (w) =>
          w.length > 1 &&
          !["under", "below", "best", "for", "with", "and", "the", "use"].includes(w) &&
          !/^\d+$/.test(w)
      );

    const list = catalog.filter((product) => {
      if (selectedCategory !== "all" && product.category !== selectedCategory) {
        return false;
      }
      if (selectedBrands.length > 0 && !selectedBrands.includes(product.brand)) {
        return false;
      }
      if (product.price > effectiveMaxPrice) {
        return false;
      }
      if (product.rating < minRating) {
        return false;
      }
      if (inStockOnly && product.stockStatus === "out_of_stock") {
        return false;
      }
      if (dealsOnly && getDiscountPercent(product.price, product.originalPrice) < 25) {
        return false;
      }
      if (terms.length > 0) {
        const text = [
          product.name,
          product.brand,
          product.categoryLabel,
          product.shortDescription,
          ...product.tags,
        ]
          .join(" ")
          .toLowerCase();
        const matchesAny = terms.some((t) => text.includes(t));
        if (!matchesAny) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "discount") {
        return (
          getDiscountPercent(b.price, b.originalPrice) -
          getDiscountPercent(a.price, a.originalPrice)
        );
      }
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.rating - a.rating;
    });
  }, [
    searchQuery,
    selectedCategory,
    selectedBrands,
    maxPrice,
    minRating,
    inStockOnly,
    dealsOnly,
    sortBy,
    catalog,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const activeCategoryName =
    selectedCategory === "all"
      ? "All Products"
      : CATEGORIES.find((c) => c.slug === selectedCategory)?.name ?? "Shop";

  const FilterPanel = (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
          Categories
        </h3>
        <div className="mt-3 space-y-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setPage(1);
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#F4F4F5] font-semibold text-[#09090B]"
                : "text-[#475569] hover:bg-[#F8FAFC]"
            }`}
          >
            <span>All Categories</span>
            <span className="text-xs">{catalog.length}</span>
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.slug);
                setPage(1);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer ${
                selectedCategory === cat.slug
                  ? "bg-[#F4F4F5] font-semibold text-[#09090B]"
                  : "text-[#475569] hover:bg-[#F8FAFC]"
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs">
                {catalog.filter((p) => p.category === cat.slug).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-[#E2E8F0] pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
            Max Price
          </h3>
          <span className="text-xs font-bold text-[#09090B] tabular-nums">
            {formatINR(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={1500}
          max={20000}
          step={500}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setPage(1);
          }}
          aria-label="Maximum price filter"
          className="mt-3 w-full accent-[#09090B] cursor-pointer"
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[2500, 3000, 5000, 20000].map((cap) => (
            <button
              key={cap}
              type="button"
              onClick={() => {
                setMaxPrice(cap);
                setPage(1);
              }}
              className={`rounded-lg border px-2 py-1 text-[11px] font-medium cursor-pointer ${
                maxPrice === cap
                  ? "border-[#09090B] bg-[#F4F4F5] text-[#09090B]"
                  : "border-[#E2E8F0] bg-white text-[#64748B]"
              }`}
            >
              {cap === 20000 ? "Any" : `≤ ${formatINR(cap)}`}
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="border-t border-[#E2E8F0] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
          Brand
        </h3>
        <div className="mt-3 space-y-2">
          {availableBrands.map((brand) => (
            <label
              key={brand}
              className="flex items-center gap-2.5 text-sm text-[#0F172A] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#09090B]"
              />
              <span>{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div className="border-t border-[#E2E8F0] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
          Customer Rating
        </h3>
        <div className="mt-3 space-y-1.5">
          {[
            { label: "All Ratings", value: 0 },
            { label: "4.5★ & above", value: 4.5 },
            { label: "4.7★ & above", value: 4.7 },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                setMinRating(opt.value);
                setPage(1);
              }}
              className={`block w-full rounded-xl px-3 py-1.5 text-left text-sm cursor-pointer ${
                minRating === opt.value
                  ? "bg-[#F4F4F5] font-semibold text-[#09090B]"
                  : "text-[#475569] hover:bg-[#F8FAFC]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability & Deals */}
      <div className="border-t border-[#E2E8F0] pt-5 space-y-2.5">
        <label className="flex items-center justify-between text-sm text-[#0F172A] cursor-pointer">
          <span>In Stock Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              setPage(1);
            }}
            className="h-4 w-4 accent-[#09090B]"
          />
        </label>
        <label className="flex items-center justify-between text-sm text-[#0F172A] cursor-pointer">
          <span>25%+ Smart Deals</span>
          <input
            type="checkbox"
            checked={dealsOnly}
            onChange={(e) => {
              setDealsOnly(e.target.checked);
              setPage(1);
            }}
            className="h-4 w-4 accent-[#09090B]"
          />
        </label>
      </div>

      <Button variant="outline" size="sm" fullWidth onClick={resetFilters}>
        Reset All Filters
      </Button>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1620px] px-5 py-10 sm:px-8 lg:px-14 lg:py-14">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#64748B]">
        <Link href="/" className="hover:text-[#09090B]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-[#09090B]">
          Shop
        </Link>
        {selectedCategory !== "all" && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-[#0F172A]">{activeCategoryName}</span>
          </>
        )}
      </nav>

      {/* Heading & Search */}
      <div className="mt-4 flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {dealsOnly ? "Smart Deals & Offers" : activeCategoryName}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Showing{" "}
            <span className="font-semibold text-[#0F172A] tabular-nums">
              {filteredProducts.length}
            </span>{" "}
            curated products
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-[260px]">
            <Sparkles className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#09090B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by keyword or 'under ₹3,000'..."
              aria-label="Filter catalog by keyword"
              className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white pl-9 pr-8 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#09090B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </Button>

            <div className="w-48">
              <Select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="ai">Sort: AI Match</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
                <option value="discount">Biggest Discount</option>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-[#E2E8F0] bg-white p-5">
            {FilterPanel}
          </div>
        </aside>

        {/* Product Grid & Pagination */}
        <div className="lg:col-span-9">
          {paginatedProducts.length === 0 ? (
            <EmptyState
              icon={<Sparkles className="h-6 w-6" />}
              title="No matching products found"
              description="Try adjusting your price cap, brand filter, or search phrase."
              action={
                <Button variant="primary" onClick={resetFilters}>
                  Reset All Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} showAiReason />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-between border-t border-[#E2E8F0] pt-6">
                  <p className="text-xs text-[#64748B] tabular-nums">
                    Page {safePage} of {totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={safePage === 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </Button>
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPage(p)}
                        className={`h-9 w-9 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                          p === safePage
                            ? "bg-[#09090B] text-white"
                            : "border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={safePage === totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <Drawer
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        side="left"
        widthClass="max-w-xs"
        title="Filter Catalog"
        subtitle={`${filteredProducts.length} matching products`}
        footer={
          <Button
            variant="primary"
            fullWidth
            onClick={() => setMobileFiltersOpen(false)}
          >
            Show {filteredProducts.length} Results
          </Button>
        }
      >
        {FilterPanel}
      </Drawer>
    </div>
  );
}
