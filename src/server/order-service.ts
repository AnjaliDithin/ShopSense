import crypto from "crypto";
import { calculateCartTotals } from "@/lib/format";
import { CartItem, OrderRecord } from "@/types";
import { addStoreOrder, getStoreOrders, getStoreProducts, saveStoreOrders } from "./store-data";
import { FulfillmentStatus } from "@/types";

export interface CheckoutItemInput {
  productId: string;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

export interface PendingCheckoutSession {
  orderNumber: string;
  razorpayOrderId: string;
  amountPaise: number;
  currency: "INR";
  keyId: string;
  mode: "razorpay-live" | "razorpay-sandbox";
  items: CartItem[];
  subtotal: number;
  gstAmount: number;
  deliveryCharge: number;
  totalAmount: number;
  customer: OrderRecord["customer"];
  address: OrderRecord["address"];
  paymentMethod: OrderRecord["paymentMethod"];
}

const pendingSessions = new Map<string, PendingCheckoutSession>();

export function priceCartFromServerCatalog(inputs: CheckoutItemInput[]): {
  items: CartItem[];
  totals: ReturnType<typeof calculateCartTotals>;
} {
  const products = getStoreProducts();
  const items: CartItem[] = [];

  for (const input of inputs) {
    const product = products.find((p) => p.id === input.productId);
    if (!product || product.stockStatus === "out_of_stock") {
      throw new Error(`Product ${input.productId} is unavailable.`);
    }
    const qty = Math.max(1, Math.min(10, Math.floor(input.quantity)));
    items.push({
      id: `${product.id}__${input.selectedColor ?? "default"}__${input.selectedSize ?? "default"}`,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      image: product.image,
      price: product.price,
      originalPrice: product.originalPrice,
      quantity: qty,
      selectedColor: input.selectedColor,
      selectedSize: input.selectedSize,
    });
  }

  if (items.length === 0) {
    throw new Error("Cart cannot be empty.");
  }

  return {
    items,
    totals: calculateCartTotals(items),
  };
}

export async function createServerCheckoutSession(params: {
  items: CheckoutItemInput[];
  customer: OrderRecord["customer"];
  address: OrderRecord["address"];
  paymentMethod: OrderRecord["paymentMethod"];
}): Promise<PendingCheckoutSession> {
  const { items, totals } = priceCartFromServerCatalog(params.items);
  const amountPaise = totals.totalAmount * 100;
  const orderNumber = `SS-2026-${crypto.randomInt(10000, 99999)}`;

  // GO-LIVE (Razorpay): Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local.
  // When both are set, this automatically switches from sandbox demo to Razorpay Orders API.
  const keyId = process.env.RAZORPAY_KEY_ID ?? "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET ?? "";

  let razorpayOrderId = `order_demo_${crypto.randomBytes(6).toString("hex")}`;
  let mode: PendingCheckoutSession["mode"] = "razorpay-sandbox";

  if (keyId && keySecret) {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: orderNumber,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to create Razorpay order");
    }
    const rzpOrder = (await response.json()) as { id: string };
    razorpayOrderId = rzpOrder.id;
    mode = "razorpay-live";
  }

  const session: PendingCheckoutSession = {
    orderNumber,
    razorpayOrderId,
    amountPaise,
    currency: "INR",
    keyId: keyId || "rzp_test_shopsense_demo",
    mode,
    items,
    subtotal: totals.subtotal,
    gstAmount: totals.gstAmount,
    deliveryCharge: totals.deliveryCharge,
    totalAmount: totals.totalAmount,
    customer: params.customer,
    address: params.address,
    paymentMethod: params.paymentMethod,
  };

  pendingSessions.set(orderNumber, session);
  return session;
}

export function verifyAndFinalizeOrder(params: {
  orderNumber: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
}): OrderRecord {
  const session = pendingSessions.get(params.orderNumber);
  if (!session) {
    throw new Error("Checkout session not found or expired.");
  }

  if (session.mode === "razorpay-live") {
    const secret = process.env.RAZORPAY_KEY_SECRET ?? "";
    if (!params.razorpayPaymentId || !params.razorpaySignature) {
      throw new Error("Missing Razorpay verification fields.");
    }
    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`)
      .digest("hex");

    if (expected !== params.razorpaySignature) {
      throw new Error("Invalid Razorpay payment signature.");
    }
  }

  const paymentLabel =
    session.paymentMethod === "upi"
      ? "UPI (Razorpay Verified)"
      : session.paymentMethod === "card"
      ? "Credit / Debit Card (Razorpay Verified)"
      : "Net Banking (Razorpay Verified)";

  const order: OrderRecord = {
    orderNumber: session.orderNumber,
    createdAt: new Date().toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
    paymentMethod: session.paymentMethod,
    paymentLabel,
    paymentStatus: "Paid",
    fulfillmentStatus: "unfulfilled",
    customer: session.customer,
    address: session.address,
    items: session.items,
    subtotal: session.subtotal,
    gstAmount: session.gstAmount,
    deliveryCharge: session.deliveryCharge,
    totalAmount: session.totalAmount,
  };

  addStoreOrder(order);
  pendingSessions.delete(order.orderNumber);
  return order;
}

export function getCompletedOrder(orderNumber: string): OrderRecord | null {
  return getStoreOrders().find((o) => o.orderNumber === orderNumber) ?? null;
}

export function listAllOrders(): OrderRecord[] {
  return getStoreOrders();
}

export function updateOrderFulfillment(
  orderNumber: string,
  fulfillmentStatus: FulfillmentStatus
): OrderRecord | null {
  const orders = getStoreOrders();
  const idx = orders.findIndex((o) => o.orderNumber === orderNumber);
  if (idx === -1) return null;

  const updated = { ...orders[idx], fulfillmentStatus };
  const next = [...orders];
  next[idx] = updated;
  saveStoreOrders(next);
  return updated;
}
