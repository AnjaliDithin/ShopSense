"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { PRODUCTS } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/shop/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const savedProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="border-b border-[#E2E8F0] pb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          Saved Wishlist
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          {savedProducts.length} saved {savedProducts.length === 1 ? "item" : "items"}
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={<Heart className="h-6 w-6" />}
            title="Your wishlist is empty"
            description="Tap the heart icon on any product to save items and compare them later."
            action={
              <Link href="/shop">
                <Button variant="primary" size="lg">
                  Explore Products
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} showAiReason />
          ))}
        </div>
      )}
    </div>
  );
}
