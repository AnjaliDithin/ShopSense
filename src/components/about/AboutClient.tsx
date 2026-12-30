"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Compass,
  Layers,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { useStore } from "@/context/StoreContext";
import { Button } from "@/components/ui/Button";
import { EditableText } from "@/components/cms/EditableText";

interface StoryChapter {
  id: string;
  step: string;
  label: string;
  year: string;
  title: string;
  body: string;
  image: string;
  highlight: string;
  isCmsStory?: boolean;
  isCmsMission?: boolean;
}

const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: "spark",
    step: "01",
    label: "The Spark",
    year: "2024 · Bengaluru",
    title: "Why We Built ShopSense",
    body: "Online shopping often forces buyers to dig through hundreds of noisy listings. We started in Bengaluru to bring design clarity, honest verification, and calm curation to everyday essentials.",
    image: "/images/hero-showcase.jpg",
    highlight: "Design-first curation without cluttered marketplaces",
    isCmsStory: true,
  },
  {
    id: "craft",
    step: "02",
    label: "Craft & Curation",
    year: "2025 · Studio Standards",
    title: "Our Product & Design Principles",
    body: "Every product in our catalog is vetted for daily durability, fair INR value, and verified buyer sentiment—backed by fast pan-India delivery and transparent GST invoicing.",
    image: "/images/product-headphones.jpg",
    highlight: "100% vetted materials, acoustics, and ergonomics",
    isCmsMission: true,
  },
  {
    id: "studio",
    step: "03",
    label: "Bengaluru Studio",
    year: "2026 · Express Network",
    title: "Engineered for Modern Work & Travel",
    body: "From waterproof 16-inch commuter packs to architectural CRI 97+ desk lighting, our studio curates gear tested across Indian commutes, flights, and hybrid workspaces.",
    image: "/images/product-lamp.jpg",
    highlight: "24h metro dispatch with 7-day easy replacement",
  },
  {
    id: "future",
    step: "04",
    label: "Looking Ahead",
    year: "Next · Smart Commerce",
    title: "Built Around Clarity, Not Clutter",
    body: "We continue refining visual product discovery, honest review verification, and zero-friction checkout so every purchase feels deliberate and confident.",
    image: "/images/product-shoes.jpg",
    highlight: "Transparent INR pricing & verified community feedback",
  },
];

const CORE_PILLARS = [
  {
    id: "reviews",
    step: "01",
    title: "Verified Reviews Only",
    summary: "Real feedback from confirmed buyers with zero paid noise.",
    detail:
      "Every rating and pros/cons highlight comes from verified orders so you see honest comfort, battery, and durability insights before buying.",
    icon: CheckCircle2,
  },
  {
    id: "shipping",
    step: "02",
    title: "Pan-India Express",
    summary: "Free shipping above ₹999 with 24h metro dispatch.",
    detail:
      "Orders placed before 2 PM ship same day from regional hubs across Bengaluru, Mumbai, and Delhi NCR with 7-day hassle-free exchanges.",
    icon: Truck,
  },
  {
    id: "billing",
    step: "03",
    title: "Transparent GST Billing",
    summary: "Clear INR pricing with instant UPI, Card & Net Banking.",
    detail:
      "Every order includes a downloadable GST tax invoice for personal or company reimbursement with zero hidden convenience fees.",
    icon: ShieldCheck,
  },
];

export function AboutClient() {
  const { storefront, updateStorefront } = useCms();
  const { openAiWithPrompt } = useStore();

  const [activeChapterId, setActiveChapterId] = useState(STORY_CHAPTERS[0].id);
  const [activePillarId, setActivePillarId] = useState(CORE_PILLARS[0].id);

  const activeChapter =
    STORY_CHAPTERS.find((c) => c.id === activeChapterId) ?? STORY_CHAPTERS[0];

  return (
    <div>
      {/* Section 1 (DARK GLOBAL GRADIENT): Editorial About Hero + Studio Film */}
      <section className="ss-grad-dark text-white">
        <div className="mx-auto max-w-[1620px] px-5 py-16 sm:px-8 lg:px-14 lg:py-28">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="min-w-0 lg:col-span-7 space-y-6">
              <span className="ss-anim-title inline-flex items-center gap-2 border border-white/20 bg-white/8 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-cyan-300">
                <Compass className="h-3.5 w-3.5" />
                <EditableText
                  value={storefront.aboutBadge}
                  onSave={(val) => updateStorefront({ aboutBadge: val })}
                  lightSurface
                />
              </span>

              <h1 className="ss-anim-title font-display text-4xl font-bold tracking-[-0.035em] sm:text-6xl lg:text-[74px] lg:leading-[1.01]">
                <span className="ss-grad-text-dark">
                  <EditableText
                    value={storefront.aboutTitle}
                    onSave={(val) => updateStorefront({ aboutTitle: val })}
                    lightSurface
                  />
                </span>
              </h1>

              <EditableText
                as="p"
                multiline
                value={storefront.aboutSubtitle}
                onSave={(val) => updateStorefront({ aboutSubtitle: val })}
                lightSurface
                className="ss-anim-sub max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg"
              />

              <div className="ss-anim-cta flex flex-wrap gap-3 pt-2">
                <Link href="/shop">
                  <Button
                    variant="accent"
                    size="lg"
                    className="ss-grad-btn !border-0 shadow-lg shadow-black/40"
                  >
                    Explore Catalog
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <a
                  href="#our-story"
                  className="inline-flex h-12 items-center gap-2 border border-white/25 bg-white/8 px-5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/15"
                >
                  Our Story
                  <ArrowDown className="h-4 w-4" />
                </a>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => openAiWithPrompt()}
                  className="!border-white/25 !bg-transparent !text-white hover:!bg-white/12 hover:!border-white"
                >
                  <Sparkles className="h-4 w-4 text-cyan-300" />
                  Product Concierge
                </Button>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div className="relative overflow-hidden border border-white/20 bg-black shadow-2xl">
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  poster="/images/hero-showcase.jpg"
                  aria-label="ShopSense studio showcase film"
                  className="aspect-[4/3] w-full object-cover"
                >
                  <source src="/videos/hero-reel.mp4" type="video/mp4" />
                </video>
                <div className="border-t border-white/15 bg-black/85 px-4 py-3 text-xs font-medium text-zinc-300 flex items-center justify-between">
                  <span>Bengaluru Design Studio</span>
                  <span className="text-cyan-300 font-semibold">Est. 2024</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 (LIGHT GLOBAL GRADIENT): Interactive Impact Metrics */}
      <section className="ss-grad-light border-y border-zinc-200 py-16 sm:py-24">
        <div className="mx-auto max-w-[1620px] px-5 sm:px-8 lg:px-14">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                valKey: "aboutStat1Value" as const,
                lblKey: "aboutStat1Label" as const,
                val: storefront.aboutStat1Value,
                lbl: storefront.aboutStat1Label,
                tag: "Curated Scope",
              },
              {
                valKey: "aboutStat2Value" as const,
                lblKey: "aboutStat2Label" as const,
                val: storefront.aboutStat2Value,
                lbl: storefront.aboutStat2Label,
                tag: "Community Trust",
              },
              {
                valKey: "aboutStat3Value" as const,
                lblKey: "aboutStat3Label" as const,
                val: storefront.aboutStat3Value,
                lbl: storefront.aboutStat3Label,
                tag: "Delivery Speed",
              },
            ].map((stat) => (
              <div
                key={stat.valKey}
                className="group border border-zinc-300 bg-white/90 p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#09090B] hover:bg-[#09090B] hover:text-white"
              >
                <p className="text-[11px] font-semibold uppercase tracking-widest text-indigo-700 group-hover:text-cyan-300">
                  {stat.tag}
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#09090B] group-hover:text-white tabular-nums">
                  <EditableText
                    value={stat.val}
                    onSave={(val) => updateStorefront({ [stat.valKey]: val })}
                  />
                </p>
                <p className="mt-1.5 text-sm font-medium text-zinc-600 group-hover:text-zinc-300">
                  <EditableText
                    value={stat.lbl}
                    onSave={(val) => updateStorefront({ [stat.lblKey]: val })}
                  />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3 (DARK GLOBAL GRADIENT): Interactive Our Story Chapters */}
      <section id="our-story" className="ss-grad-dark py-20 text-white sm:py-28">
        <div className="mx-auto max-w-[1620px] px-5 sm:px-8 lg:px-14 space-y-10">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-300">
                <Layers className="h-3.5 w-3.5" />
                Interactive Timeline
              </span>
              <h2 className="mt-2 font-display text-4xl font-bold tracking-[-0.035em] sm:text-5xl lg:text-[56px] lg:leading-[1.04]">
                <span className="ss-grad-text-dark">Our Story, Chapter by Chapter</span>
              </h2>
            </div>
            <p className="max-w-md text-sm text-zinc-400">
              Select any chapter below to explore how our studio built a calmer, clearer standard for modern commerce.
            </p>
          </div>

          {/* Interactive Chapter Selector Tabs */}
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {STORY_CHAPTERS.map((chap) => {
              const selected = chap.id === activeChapter.id;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => setActiveChapterId(chap.id)}
                  className={`border p-4 text-left transition-all cursor-pointer ${
                    selected
                      ? "border-cyan-400 bg-white/12 text-white shadow-lg"
                      : "border-white/15 bg-white/4 text-zinc-400 hover:border-white/40 hover:text-white"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-widest">
                    <span className={selected ? "text-cyan-300" : "text-zinc-500"}>
                      {chap.step}
                    </span>
                    <span>{chap.year.split("·")[0].trim()}</span>
                  </div>
                  <p className="mt-2 font-display text-base font-bold text-white">
                    {chap.label}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Interactive Story Stage */}
          <div
            key={activeChapter.id}
            className="grid items-stretch border border-white/15 bg-black/60 backdrop-blur-md lg:grid-cols-12"
          >
            <div className="min-w-0 lg:col-span-6 overflow-hidden bg-zinc-900 min-h-[280px] sm:min-h-[360px]">
              <img
                src={activeChapter.image}
                alt={activeChapter.title}
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>

            <div className="min-w-0 lg:col-span-6 flex flex-col justify-between p-7 sm:p-10">
              <div className="space-y-4">
                <span className="ss-anim-title inline-block border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-cyan-300">
                  {activeChapter.year}
                </span>

                <h3 className="ss-anim-title font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  {activeChapter.isCmsStory ? (
                    <EditableText
                      value={storefront.aboutStoryTitle}
                      onSave={(val) => updateStorefront({ aboutStoryTitle: val })}
                      lightSurface
                    />
                  ) : activeChapter.isCmsMission ? (
                    <EditableText
                      value={storefront.aboutMissionTitle}
                      onSave={(val) => updateStorefront({ aboutMissionTitle: val })}
                      lightSurface
                    />
                  ) : (
                    activeChapter.title
                  )}
                </h3>

                <div className="ss-anim-sub text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {activeChapter.isCmsStory ? (
                    <EditableText
                      as="p"
                      multiline
                      value={storefront.aboutStoryBody}
                      onSave={(val) => updateStorefront({ aboutStoryBody: val })}
                      lightSurface
                    />
                  ) : activeChapter.isCmsMission ? (
                    <EditableText
                      as="p"
                      multiline
                      value={storefront.aboutMissionBody}
                      onSave={(val) => updateStorefront({ aboutMissionBody: val })}
                      lightSurface
                    />
                  ) : (
                    <p>{activeChapter.body}</p>
                  )}
                </div>
              </div>

              <div className="ss-anim-cta mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
                <span className="text-xs font-semibold text-cyan-300">
                  {activeChapter.highlight}
                </span>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 bg-white px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-zinc-200"
                >
                  Shop Collection
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4 (LIGHT GLOBAL GRADIENT): Interactive Core Pillars */}
      <section className="ss-grad-light py-20 sm:py-28">
        <div className="mx-auto max-w-[1620px] px-5 sm:px-8 lg:px-14 space-y-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-700">
                How We Work
              </p>
              <h2 className="mt-2 font-display text-4xl font-bold tracking-[-0.035em] sm:text-5xl lg:text-[56px] lg:leading-[1.04]">
                <span className="ss-grad-text-light">Built on Three Guarantees</span>
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#09090B] underline underline-offset-4 hover:text-indigo-700"
            >
              Browse full catalog
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {CORE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const isSelected = activePillarId === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActivePillarId(pillar.id)}
                  onMouseEnter={() => setActivePillarId(pillar.id)}
                  className={`flex flex-col justify-between border p-7 text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#09090B] bg-[#09090B] text-white shadow-xl"
                      : "border-zinc-300 bg-white text-[#09090B] hover:border-[#09090B]"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-10 w-10 items-center justify-center border ${
                          isSelected
                            ? "border-white/25 bg-white text-[#09090B]"
                            : "border-zinc-200 bg-zinc-50 text-[#09090B]"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span
                        className={`text-xs font-bold tracking-widest ${
                          isSelected ? "text-cyan-300" : "text-zinc-400"
                        }`}
                      >
                        {pillar.step}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold">
                      {pillar.title}
                    </h3>

                    <p
                      className={`text-sm leading-relaxed ${
                        isSelected ? "text-zinc-300" : "text-zinc-600"
                      }`}
                    >
                      {isSelected ? pillar.detail : pillar.summary}
                    </p>
                  </div>

                  <div
                    className={`mt-6 pt-4 border-t text-xs font-semibold ${
                      isSelected
                        ? "border-white/15 text-cyan-300"
                        : "border-zinc-100 text-zinc-500"
                    }`}
                  >
                    {isSelected ? "Active Standard" : "Click to read details →"}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
