"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatINR } from "@/lib/format";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    totals,
    isCartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
  } = useStore();

  return (
    <Drawer
      open={isCartOpen}
      onClose={() => setCartOpen(false)}
      title={`Shopping Cart (${cartCount})`}
      subtitle="Free express delivery on orders above ₹999"
      footer={
        cart.length > 0 ? (
          <div className="space-y-4">
            <div className="space-y-1.5 text-sm">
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
              <div className="flex justify-between border-t border-[#E2E8F0] pt-2 text-base font-bold text-[#0F172A]">
                <span>Total Amount</span>
                <span className="tabular-nums">{formatINR(totals.totalAmount)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Link href="/cart" onClick={() => setCartOpen(false)}>
                <Button variant="outline" fullWidth>
                  View Cart
                </Button>
              </Link>
              <Link href="/checkout" onClick={() => setCartOpen(false)}>
                <Button variant="primary" fullWidth>
                  Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        ) : undefined
      }
    >
      {cart.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Your cart is empty"
          description="Explore our AI-curated catalog or ask the assistant for tailored recommendations."
          action={
            <Link href="/shop" onClick={() => setCartOpen(false)}>
              <Button variant="primary">Continue Shopping</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {cart.map((item) => (
            <div
              key={item.id}
              className="flex gap-3.5 rounded-2xl border border-[#E2E8F0] bg-white p-3"
            >
              <Link
                href={`/products/${item.slug}`}
                onClick={() => setCartOpen(false)}
                className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F8FAFC]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="line-clamp-1 text-sm font-semibold text-[#09090B] hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {[item.selectedColor, item.selectedSize].filter(Boolean).join(" • ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="rounded-lg p-1 text-[#94A3B8] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="flex h-7 w-7 items-center justify-center text-[#0F172A] hover:bg-[#E2E8F0]/60 cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-7 text-center text-xs font-semibold text-[#0F172A] tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="flex h-7 w-7 items-center justify-center text-[#0F172A] hover:bg-[#E2E8F0]/60 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Drawer>
  );
}
