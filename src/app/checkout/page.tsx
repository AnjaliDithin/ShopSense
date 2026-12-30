"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  ChevronRight,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

type PaymentMethod = "upi" | "card" | "netbanking";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, totals, placeOrder } = useStore();

  const [fullName, setFullName] = useState("Aarav Sethi");
  const [email, setEmail] = useState("aarav.sethi@example.in");
  const [phone, setPhone] = useState("+91 98450 12345");
  const [street, setStreet] = useState("42, 12th Main Road, Indiranagar");
  const [apartment, setApartment] = useState("Suite 4B, Horizon Residency");
  const [city, setCity] = useState("Bengaluru");
  const [state, setState] = useState("Karnataka");
  const [pincode, setPincode] = useState("560038");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [upiId, setUpiId] = useState("aarav@okhdfcbank");
  const [isProcessing, setIsProcessing] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title="No items in checkout"
          description="Add products to your cart before proceeding to payment."
          action={
            <Link href="/shop">
              <Button variant="primary">Explore Products</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) nextErrors.fullName = "Full name is required";
    if (!email.includes("@")) nextErrors.email = "Valid email is required";
    if (phone.trim().length < 10) nextErrors.phone = "Valid phone number is required";
    if (!street.trim()) nextErrors.street = "Street address is required";
    if (!city.trim()) nextErrors.city = "City is required";
    if (!/^\d{6}$/.test(pincode)) nextErrors.pincode = "Enter a valid 6-digit PIN code";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsProcessing(true);

    try {
      const orderRes = await fetch("/api/checkout/razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            selectedColor: item.selectedColor,
            selectedSize: item.selectedSize,
          })),
          customer: { fullName, email, phone },
          address: { street, apartment, city, state, pincode },
          paymentMethod,
        }),
      });

      if (!orderRes.ok) {
        const errBody = (await orderRes.json()) as { error?: string };
        throw new Error(errBody.error || "Unable to create checkout order");
      }

      const session = (await orderRes.json()) as {
        orderNumber: string;
        razorpayOrderId: string;
        keyId?: string;
        amountPaise?: number;
      };

      // GO-LIVE (Razorpay Checkout Modal): Load https://checkout.razorpay.com/v1/checkout.js
      // and open `new window.Razorpay({ key: session.keyId, amount: session.amountPaise, order_id: session.razorpayOrderId, handler: (res) => ... })`,
      // then pass `res.razorpay_payment_id` and `res.razorpay_signature` to /api/checkout/verify below.
      const verifyRes = await fetch("/api/checkout/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: session.orderNumber,
          razorpayOrderId: session.razorpayOrderId,
        }),
      });

      if (!verifyRes.ok) {
        const errBody = (await verifyRes.json()) as { error?: string };
        throw new Error(errBody.error || "Payment verification failed");
      }

      const { order } = (await verifyRes.json()) as {
        order: Parameters<typeof placeOrder>[0];
      };

      placeOrder(order);
      router.push(`/order-confirmation?order=${encodeURIComponent(order.orderNumber)}`);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Payment failed. Please try again."
      );
      setIsProcessing(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#64748B]">
        <Link href="/" className="hover:text-[#09090B]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/cart" className="hover:text-[#09090B]">
          Cart
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#0F172A]">Checkout</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Secure Checkout
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Complete your delivery details and select your preferred payment method.
          </p>
        </div>
        <Badge variant="success">
          <Lock className="h-3 w-3" />
          256-Bit Encrypted Checkout
        </Badge>
      </div>

      <form onSubmit={handlePayNow} className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left Forms */}
        <div className="lg:col-span-7 space-y-6">
          {/* Customer & Contact Information */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              1. Customer &amp; Contact Information
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  label="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  error={errors.fullName}
                />
              </div>
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
                hint="Order updates & GST invoice will be sent here"
              />
              <Input
                label="Phone Number"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={errors.phone}
                hint="Used for delivery courier coordination"
              />
            </div>
          </section>

          {/* Delivery Address */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              2. Delivery Address
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  label="Street Address"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  error={errors.street}
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Apartment, Suite, or Landmark (Optional)"
                  value={apartment}
                  onChange={(e) => setApartment(e.target.value)}
                />
              </div>
              <Input
                label="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                error={errors.city}
              />
              <Select
                label="State"
                value={state}
                onChange={(e) => setState(e.target.value)}
              >
                <option value="Karnataka">Karnataka</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Delhi NCR">Delhi NCR</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Telangana">Telangana</option>
                <option value="Gujarat">Gujarat</option>
              </Select>
              <Input
                label="PIN Code"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                error={errors.pincode}
              />
            </div>
          </section>

          {/* Payment Options */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#0F172A]">
                3. Payment Options
              </h2>
              <Badge variant="accent">Razorpay Gateway Planned</Badge>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  id: "upi" as const,
                  title: "UPI",
                  subtitle: "GPay, PhonePe, Paytm",
                  icon: <Smartphone className="h-4 w-4" />,
                },
                {
                  id: "card" as const,
                  title: "Credit / Debit Card",
                  subtitle: "Visa, Mastercard, RuPay",
                  icon: <CreditCard className="h-4 w-4" />,
                },
                {
                  id: "netbanking" as const,
                  title: "Net Banking",
                  subtitle: "HDFC, ICICI, SBI, Axis",
                  icon: <Building2 className="h-4 w-4" />,
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={`flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    paymentMethod === opt.id
                      ? "border-[#09090B] bg-[#F4F4F5]/60 ring-2 ring-[#09090B]/15"
                      : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      paymentMethod === opt.id
                        ? "bg-[#09090B] text-white"
                        : "bg-[#F1F5F9] text-[#0F172A]"
                    }`}
                  >
                    {opt.icon}
                  </span>
                  <span className="text-sm font-semibold text-[#0F172A]">{opt.title}</span>
                  <span className="text-[11px] text-[#64748B]">{opt.subtitle}</span>
                </button>
              ))}
            </div>

            {paymentMethod === "upi" && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <Input
                  label="UPI ID / VPA"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis"
                  hint="Instant approval via GPay, PhonePe, BHIM or Paytm"
                />
              </div>
            )}

            {paymentMethod === "card" && (
              <div className="grid gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Input label="Card Number" defaultValue="4532 •••• •••• 8891" />
                </div>
                <Input label="Expiry (MM/YY)" defaultValue="09/29" />
                <Input label="CVV" defaultValue="•••" />
              </div>
            )}

            {paymentMethod === "netbanking" && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <Select label="Select Bank" defaultValue="hdfc">
                  <option value="hdfc">HDFC Bank</option>
                  <option value="icici">ICICI Bank</option>
                  <option value="sbi">State Bank of India</option>
                  <option value="axis">Axis Bank</option>
                  <option value="kotak">Kotak Mahindra Bank</option>
                </Select>
              </div>
            )}
          </section>
        </div>

        {/* Right Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Order Summary ({cart.length})
            </h2>

            <div className="max-h-72 space-y-3 overflow-y-auto pr-1 ss-scroll">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 shrink-0 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium text-[#0F172A]">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Qty {item.quantity}{" "}
                      {item.selectedColor ? `• ${item.selectedColor}` : ""}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[#0F172A] tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 border-t border-[#E2E8F0] pt-4 text-sm">
              <div className="flex justify-between text-[#64748B]">
                <span>Subtotal</span>
                <span className="font-medium text-[#0F172A] tabular-nums">
                  {formatINR(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>GST Breakdown (CGST 9% + SGST 9%)</span>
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
              <div className="flex justify-between border-t border-[#E2E8F0] pt-3 text-lg font-bold text-[#0F172A]">
                <span>Total Payable</span>
                <span className="tabular-nums">{formatINR(totals.totalAmount)}</span>
              </div>
            </div>

            {submitError && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {submitError}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isProcessing}
            >
              <Lock className="h-4 w-4" />
              Pay Now • {formatINR(totals.totalAmount)}
            </Button>

            <div className="flex items-start gap-2 rounded-xl bg-[#F8FAFC] p-3 text-xs text-[#64748B]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
              <span>
                Razorpay payment integration planned for production checkout. Clicking Pay Now
                simulates an instant verified confirmation.
              </span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
