const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inrFormatter.format(Math.round(amount));
}

export function getDiscountPercent(price: number, originalPrice: number): number {
  if (originalPrice <= price || originalPrice <= 0) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function calculateCartTotals(
  items: { price: number; quantity: number }[]
): {
  subtotal: number;
  gstAmount: number;
  deliveryCharge: number;
  totalAmount: number;
  freeDeliveryThreshold: number;
} {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gstAmount = Math.round(subtotal * 0.18);
  const freeDeliveryThreshold = 999;
  const deliveryCharge = subtotal === 0 || subtotal >= freeDeliveryThreshold ? 0 : 99;
  const totalAmount = subtotal + gstAmount + deliveryCharge;

  return {
    subtotal,
    gstAmount,
    deliveryCharge,
    totalAmount,
    freeDeliveryThreshold,
  };
}
