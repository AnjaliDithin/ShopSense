"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, MapPin, PackageCheck, Receipt } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import { OrderRecord } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

function OrderConfirmationContent() {
  const { lastOrder } = useStore();
  const searchParams = useSearchParams();
  const orderParam = searchParams.get("order");
  const [fetchedOrder, setFetchedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!orderParam || orderParam === lastOrder.orderNumber) return;
    let cancelled = false;
    fetch(`/api/orders/${encodeURIComponent(orderParam)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { order?: OrderRecord } | null) => {
        if (!cancelled && data?.order) {
          setFetchedOrder(data.order);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [orderParam, lastOrder.orderNumber]);

  const activeOrder = fetchedOrder ?? lastOrder;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-10">
        {/* Status Header */}
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F0FDF4] text-[#16A34A]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <Badge variant="success">Payment Status: {activeOrder.paymentStatus}</Badge>
              <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Thank you, {activeOrder.customer.fullName}!
              </h1>
              <p className="mt-1 text-sm text-[#64748B]">
                Your order has been confirmed and is being prepared for dispatch.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-left sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Order Number
            </p>
            <p className="mt-0.5 font-mono text-base font-bold text-[#09090B]">
              {activeOrder.orderNumber}
            </p>
          </div>
        </div>

        {/* Meta Info Grid */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
              <MapPin className="h-3.5 w-3.5 text-[#09090B]" />
              Shipping Address
            </div>
            <p className="text-xs leading-relaxed text-[#475569]">
              {activeOrder.address.street}
              {activeOrder.address.apartment ? `, ${activeOrder.address.apartment}` : ""}
              <br />
              {activeOrder.address.city}, {activeOrder.address.state} –{" "}
              {activeOrder.address.pincode}
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
              <Receipt className="h-3.5 w-3.5 text-[#09090B]" />
              Payment Details
            </div>
            <p className="text-xs text-[#475569]">{activeOrder.paymentLabel}</p>
            <p className="text-xs font-semibold text-[#16A34A]">
              Status: {activeOrder.paymentStatus}
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
              <PackageCheck className="h-3.5 w-3.5 text-[#09090B]" />
              Estimated Delivery
            </div>
            <p className="text-xs text-[#475569]">Express Dispatch (1–2 Business Days)</p>
            <p className="text-xs text-[#64748B]">Invoice sent to {activeOrder.customer.email}</p>
          </div>
        </div>

        {/* Order Items */}
        <div className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#64748B]">
            Order Summary
          </h2>
          <div className="mt-3 divide-y divide-[#F1F5F9] rounded-2xl border border-[#E2E8F0]">
            {activeOrder.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-16 shrink-0 rounded-xl bg-[#F8FAFC] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#0F172A]">{item.name}</p>
                  <p className="text-xs text-[#64748B]">
                    Qty {item.quantity}{" "}
                    {item.selectedColor ? `• ${item.selectedColor}` : ""}{" "}
                    {item.selectedSize ? `• ${item.selectedSize}` : ""}
                  </p>
                </div>
                <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="mt-6 flex flex-col items-end">
          <div className="w-full max-w-xs space-y-2 text-sm">
            <div className="flex justify-between text-[#64748B]">
              <span>Subtotal</span>
              <span className="font-medium text-[#0F172A] tabular-nums">
                {formatINR(activeOrder.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>GST (18%)</span>
              <span className="font-medium text-[#0F172A] tabular-nums">
                {formatINR(activeOrder.gstAmount)}
              </span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Delivery</span>
              <span className="font-medium text-[#16A34A] tabular-nums">
                {activeOrder.deliveryCharge === 0
                  ? "FREE"
                  : formatINR(activeOrder.deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E2E8F0] pt-2 text-base font-bold text-[#0F172A]">
              <span>Total Paid</span>
              <span className="tabular-nums">{formatINR(activeOrder.totalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-[#E2E8F0] pt-6">
          <Link href="/shop">
            <Button variant="primary" size="lg">
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline" size="lg">
              Back to Homepage
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-12 text-sm text-[#64748B]">Loading order confirmation...</div>}>
      <OrderConfirmationContent />
    </Suspense>
  );
}
