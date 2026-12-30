"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCms } from "@/context/CmsContext";
import { EditableText } from "@/components/cms/EditableText";

export function Footer() {
  const { storefront, updateStorefront } = useCms();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="ss-grad-dark border-t border-white/10 text-white">
      <div className="mx-auto max-w-[1620px] px-5 py-14 sm:px-8 lg:px-14 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#09090B]">
                <Sparkles className="h-4 w-4 text-[#09090B]" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-white">
                ShopSense
              </span>
            </Link>
            <EditableText
              as="p"
              multiline
              value={storefront.footerTagline}
              onSave={(val) => updateStorefront({ footerTagline: val })}
              lightSurface
              className="max-w-sm text-sm leading-relaxed text-zinc-400"
            />
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-zinc-400">
              <a href="#newsletter" className="hover:text-white">
                X / Twitter
              </a>
              <span>•</span>
              <a href="#newsletter" className="hover:text-white">
                Instagram
              </a>
              <span>•</span>
              <a href="#newsletter" className="hover:text-white">
                LinkedIn
              </a>
            </div>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                <EditableText
                  value={storefront.footerCol1Title}
                  onSave={(val) => updateStorefront({ footerCol1Title: val })}
                  lightSurface
                />
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
                <li>
                  <Link href="/shop" className="hover:text-white">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=electronics" className="hover:text-white">
                    Electronics
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=accessories" className="hover:text-white">
                    Laptop Backpacks
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=footwear" className="hover:text-white">
                    Running Footwear
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                <EditableText
                  value={storefront.footerCol2Title}
                  onSave={(val) => updateStorefront({ footerCol2Title: val })}
                  lightSurface
                />
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
                <li>
                  <Link href="/order-confirmation" className="hover:text-white">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-white">
                    Shopping Cart
                  </Link>
                </li>
                <li>
                  <Link href="/wishlist" className="hover:text-white">
                    Saved Wishlist
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-white">
                    Admin Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                <EditableText
                  value={storefront.footerCol3Title}
                  onSave={(val) => updateStorefront({ footerCol3Title: val })}
                  lightSurface
                />
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
                <li>
                  <Link href="/checkout" className="hover:text-white">
                    UPI &amp; Razorpay Info
                  </Link>
                </li>
                <li>
                  <Link href="/shop" className="hover:text-white">
                    7-Day Easy Returns
                  </Link>
                </li>
                <li>
                  <Link href="/shop" className="hover:text-white">
                    GST Invoice Policy
                  </Link>
                </li>
                <li>
                  <Link href="/shop" className="hover:text-white">
                    Privacy &amp; AI Ethics
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter */}
          <div id="newsletter" className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              <EditableText
                value={storefront.footerNewsletterTitle}
                onSave={(val) => updateStorefront({ footerNewsletterTitle: val })}
                lightSurface
              />
            </h4>
            <EditableText
              as="p"
              multiline
              value={storefront.footerNewsletterSubtitle}
              onSave={(val) => updateStorefront({ footerNewsletterSubtitle: val })}
              lightSurface
              className="text-sm text-zinc-400"
            />
            {subscribed ? (
              <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-medium text-white">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Subscribed! Watch your inbox for curated drops.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.in"
                  aria-label="Newsletter email address"
                  className="h-11 min-w-0 flex-1 rounded-xl border border-white/15 bg-white/6 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/50 focus:bg-white/10 focus:outline-none"
                />
                <Button
                  type="submit"
                  size="md"
                  className="!bg-white !text-[#09090B] !border-white hover:!bg-zinc-200"
                >
                  Join
                </Button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-zinc-400 sm:flex-row">
          <EditableText
            as="p"
            value={storefront.footerCopyright}
            onSave={(val) => updateStorefront({ footerCopyright: val })}
            lightSurface
          />
          <EditableText
            as="p"
            value={storefront.footerTechNote}
            onSave={(val) => updateStorefront({ footerTechNote: val })}
            lightSurface
          />
        </div>
      </div>
    </footer>
  );
}
