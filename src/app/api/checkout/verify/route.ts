import { NextResponse } from "next/server";
import { verifyAndFinalizeOrder } from "@/server/order-service";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      orderNumber?: string;
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
    };

    if (!body.orderNumber || !body.razorpayOrderId) {
      return NextResponse.json(
        { error: "orderNumber and razorpayOrderId are required." },
        { status: 400 }
      );
    }

    const order = verifyAndFinalizeOrder({
      orderNumber: body.orderNumber,
      razorpayOrderId: body.razorpayOrderId,
      razorpayPaymentId: body.razorpayPaymentId,
      razorpaySignature: body.razorpaySignature,
    });

    return NextResponse.json({ order });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Payment verification failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
