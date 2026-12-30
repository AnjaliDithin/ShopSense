"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function CartPage() {
  const { cart, cartCount, totals, updateQuantity, removeFromCart, clearCart } = useStore();

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#64748B]">
        <Link href="/" className="hover:text-[#09090B]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#0F172A]">Shopping Cart</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {cartCount} {cartCount === 1 ? "item" : "items"} ready for checkout
          </p>
        </div>
        {cart.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearCart}>
            Clear Cart
          </Button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={<ShoppingBag className="h-6 w-6" />}
            title="Your shopping cart is empty"
            description="Browse our curated electronics, backpacks, footwear, and lifestyle essentials to get started."
            action={
              <Link href="/shop">
                <Button variant="primary" size="lg">
                  Continue Shopping
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Items */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F8FAFC]"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#09090B]">{item.brand}</p>
                    <Link
                      href={`/products/${item.slug}`}
                      className="text-base font-semibold text-[#0F172A] hover:text-[#09090B]"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[#64748B]">
                      Variant:{" "}
                      {[item.selectedColor, item.selectedSize].filter(Boolean).join(" • ") ||
                        "Standard"}
                    </p>
                    <p className="text-xs text-[#64748B] tabular-nums">
                      Unit Price: {formatINR(item.price)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-5 sm:justify-end">
                    <div className="inline-flex items-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="flex h-9 w-9 items-center justify-center text-[#0F172A] hover:bg-[#E2E8F0]/60 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="flex h-9 w-9 items-center justify-center text-[#0F172A] hover:bg-[#E2E8F0]/60 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[90px]">
                      <p className="text-base font-bold text-[#0F172A] tabular-nums">
                        {formatINR(item.price * item.quantity)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded-xl p-2 text-[#94A3B8] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-5">
              <h2 className="font-display text-lg font-bold text-[#0F172A]">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-[#64748B]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#0F172A] tabular-nums">
                    {formatINR(totals.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#64748B]">
                  <span>Estimated GST (18%)</span>
                  <span className="font-medium text-[#0F172A] tabular-nums">
                    {formatINR(totals.gstAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-[#64748B]">
                  <span>Delivery Charges</span>
                  <span className="font-medium text-[#16A34A] tabular-nums">
                    {totals.deliveryCharge === 0 ? "FREE" : formatINR(totals.deliveryCharge)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E2E8F0] pt-3 text-base font-bold text-[#0F172A]">
                  <span>Total Amount</span>
                  <span className="tabular-nums">{formatINR(totals.totalAmount)}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <Link href="/checkout" className="block">
                  <Button variant="primary" size="lg" fullWidth>
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/shop" className="block">
                  <Button variant="outline" size="lg" fullWidth>
                    Continue Shopping
                  </Button>
                </Link>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] p-3 text-xs text-[#64748B]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#16A34A]" />
                <span>Safe checkout with UPI, Cards &amp; Net Banking (Razorpay ready).</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
