"use client";

import React, { useState } from "react";
import { Search, ShoppingBag, Sparkles } from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/data/catalog";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Rating } from "@/components/ui/Rating";
import { Price } from "@/components/ui/Price";
import { Modal } from "@/components/ui/Modal";
import { Drawer } from "@/components/ui/Drawer";
import { AiMessageSkeleton, ProductCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { SearchBar } from "@/components/shop/SearchBar";
import { ProductCard } from "@/components/shop/ProductCard";
import { CategoryCard } from "@/components/shop/CategoryCard";
import { RecommendationCard } from "@/components/shop/RecommendationCard";
import { AiChatBubble } from "@/components/shop/AiChatBubble";

const COLOR_TOKENS = [
  { name: "Primary (Deep Navy)", hex: "#172554", token: "--ss-primary" },
  { name: "Accent (Electric Blue)", hex: "#2563EB", token: "--ss-accent" },
  { name: "Background (Off White)", hex: "#F8FAFC", token: "--ss-background" },
  { name: "Surface (White)", hex: "#FFFFFF", token: "--ss-surface" },
  { name: "Primary Text (Dark Navy)", hex: "#0F172A", token: "--ss-text-primary" },
  { name: "Secondary Text (Gray)", hex: "#64748B", token: "--ss-text-secondary" },
  { name: "Success (Green)", hex: "#16A34A", token: "--ss-success" },
  { name: "Border (Light Gray)", hex: "#E2E8F0", token: "--ss-border" },
];

export default function DesignSystemPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8 space-y-14">
      {/* Intro */}
      <div className="border-b border-[#E2E8F0] pb-6">
        <Badge variant="accent">
          <Sparkles className="h-3 w-3" />
          ShopSense AI Design System v1.0
        </Badge>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
          Design System &amp; Reusable Component Library
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#64748B] sm:text-base">
          Developer-ready visual tokens, typography hierarchy, responsive breakpoints
          (1440px / 768px / 375px), and interactive UI primitives built for Next.js App
          Router, TypeScript, and Tailwind CSS.
        </p>
      </div>

      {/* 1. Color Palette */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#0F172A]">
          1. Color Tokens
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {COLOR_TOKENS.map((c) => (
            <div
              key={c.hex}
              className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white"
            >
              <div
                className="h-20 w-full border-b border-[#E2E8F0]"
                style={{ backgroundColor: c.hex }}
              />
              <div className="p-3.5">
                <p className="text-xs font-semibold text-[#0F172A]">{c.name}</p>
                <p className="mt-0.5 font-mono text-xs text-[#64748B]">
                  {c.hex} • {c.token}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Typography & Responsive Breakpoints */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            2. Typography Scale (Inter &amp; DM Sans)
          </h2>
          <div className="space-y-3 divide-y divide-[#F1F5F9]">
            <div className="pt-2">
              <span className="text-[11px] font-mono text-[#64748B]">Display / 48px Bold</span>
              <p className="font-display text-4xl font-bold tracking-tight text-[#0F172A]">
                Shopping Smarter Starts Here.
              </p>
            </div>
            <div className="pt-3">
              <span className="text-[11px] font-mono text-[#64748B]">H2 Section / 28px Bold</span>
              <p className="font-display text-2xl font-bold text-[#0F172A]">
                Recommended for You
              </p>
            </div>
            <div className="pt-3">
              <span className="text-[11px] font-mono text-[#64748B]">Body / 15px Regular</span>
              <p className="text-sm leading-relaxed text-[#475569]">
                Clean typography with high contrast and tabular INR numerals (₹2,299)
                for effortless scanning across desktop and mobile.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            3. Responsive Breakpoints
          </h2>
          <div className="space-y-3">
            {[
              {
                bp: "Desktop — 1440px",
                detail: "Max 1360px container, persistent 3-col catalog + sidebar, split hero & checkout.",
              },
              {
                bp: "Tablet — 768px",
                detail: "2-col product grids, slide-over filter drawer, stacked checkout summary.",
              },
              {
                bp: "Mobile — 375px",
                detail: "1-col cards, mobile search row, touch-friendly 44px+ buttons, zero overflow.",
              },
            ].map((item) => (
              <div
                key={item.bp}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
              >
                <p className="text-xs font-semibold text-[#172554]">{item.bp}</p>
                <p className="mt-1 text-xs text-[#64748B]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Buttons, Badges, Ratings & Prices */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-6">
        <h2 className="font-display text-xl font-bold text-[#0F172A]">
          4. Buttons, Badges, Rating &amp; Price Primitives
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary Navy</Button>
          <Button variant="accent">Accent Electric Blue</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="primary" loading>
            Processing
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-[#F1F5F9] pt-5">
          <Badge variant="navy">-34% Off</Badge>
          <Badge variant="accent">
            <Sparkles className="h-3 w-3" />
            AI Match
          </Badge>
          <Badge variant="success">In Stock</Badge>
          <Badge variant="warning">Only 4 left</Badge>
          <Badge variant="danger">Out of Stock</Badge>
          <Badge variant="neutral">Verified Buyer</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-8 border-t border-[#F1F5F9] pt-5">
          <Rating rating={4.8} reviewCount={1248} size="md" />
          <Price price={2299} originalPrice={3499} size="lg" />
        </div>
      </section>

      {/* 5. Inputs, Form Fields & Search Bars */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-6">
        <h2 className="font-display text-xl font-bold text-[#0F172A]">
          5. Form Fields &amp; AI Search Bar
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Text Input"
            placeholder="Enter delivery name"
            leadingIcon={<Search className="h-4 w-4" />}
          />
          <Input
            label="Validation State"
            defaultValue="1234"
            error="Enter a valid 6-digit PIN code"
          />
          <Select label="Sort Dropdown" defaultValue="ai">
            <option value="ai">AI Recommended</option>
            <option value="low">Price: Low to High</option>
          </Select>
        </div>
        <SearchBar
          variant="ai"
          onSearch={() => {}}
          showSuggestions
        />
      </section>

      {/* 6. Product, Category, Recommendation & AI Chat Cards */}
      <section className="space-y-6">
        <h2 className="font-display text-xl font-bold text-[#0F172A]">
          6. Product Cards, Category Cards &amp; AI Chat Bubbles
        </h2>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <ProductCard product={PRODUCTS[1]} showAiReason />
          </div>
          <div className="lg:col-span-3 space-y-4">
            <CategoryCard category={CATEGORIES[3]} />
            <RecommendationCard
              product={PRODUCTS[0]}
              reason={PRODUCTS[0].aiReason}
            />
          </div>
          <div className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <AiChatBubble
              message={{
                id: "demo-user",
                role: "user",
                content: "I need a laptop backpack for office use under ₹3,000.",
                timestamp: "Now",
              }}
            />
            <AiChatBubble
              message={{
                id: "demo-ai",
                role: "assistant",
                content: "Here is a top waterproof option under ₹3,000:",
                timestamp: "Now",
                recommendations: [
                  {
                    product: PRODUCTS[1],
                    matchReason: PRODUCTS[1].aiReason,
                  },
                ],
              }}
            />
          </div>
        </div>
      </section>

      {/* 7. Modal, Drawer, Skeletons & Empty States */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            7. Modal, Slide-Over Drawer, Loading Skeletons &amp; Empty States
          </h2>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setModalOpen(true)}>
              Open Sample Modal
            </Button>
            <Button variant="primary" onClick={() => setDrawerOpen(true)}>
              Open Sample Drawer
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <ProductCardSkeleton />
          <div className="rounded-2xl border border-[#E2E8F0] p-4 space-y-4">
            <p className="text-xs font-semibold text-[#64748B]">AI Loading Skeleton</p>
            <AiMessageSkeleton />
          </div>
          <EmptyState
            icon={<ShoppingBag className="h-5 w-5" />}
            title="Empty State Component"
            description="Used when cart, wishlist, or filtered catalog returns zero results."
            action={<Button size="sm">Browse Catalog</Button>}
          />
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Reusable Modal Component"
        subtitle="Accessible keyboard Escape dismissal & backdrop blur"
      >
        <p className="text-sm text-[#475569]">
          This reusable modal is used for account details, confirmations, and quick views.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setModalOpen(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={() => setModalOpen(false)}>
            Confirm
          </Button>
        </div>
      </Modal>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Reusable Slide-Over Drawer"
        subtitle="Powers Shopping Cart, AI Companion & Mobile Filters"
        footer={
          <Button fullWidth onClick={() => setDrawerOpen(false)}>
            Done
          </Button>
        }
      >
        <p className="text-sm text-[#475569]">
          Slide-over drawers keep shoppers in context while editing their cart,
          filtering products on mobile, or chatting with ShopSense AI.
        </p>
      </Drawer>
    </div>
  );
}
