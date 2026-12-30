import { NextResponse } from "next/server";
import { getCompletedOrder, updateOrderFulfillment } from "@/server/order-service";
import { FulfillmentStatus } from "@/types";

export async function GET(
  _req: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;
  const order = getCompletedOrder(orderNumber);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ order });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await context.params;
    const body = (await req.json()) as { fulfillmentStatus?: FulfillmentStatus };

    if (!body.fulfillmentStatus) {
      return NextResponse.json(
        { error: "fulfillmentStatus is required" },
        { status: 400 }
      );
    }

    const order = updateOrderFulfillment(orderNumber, body.fulfillmentStatus);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
