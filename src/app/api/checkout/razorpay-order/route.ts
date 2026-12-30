import { NextResponse } from "next/server";
import { CheckoutItemInput, createServerCheckoutSession } from "@/server/order-service";
import { OrderRecord } from "@/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      items?: CheckoutItemInput[];
      customer?: OrderRecord["customer"];
      address?: OrderRecord["address"];
      paymentMethod?: OrderRecord["paymentMethod"];
    };

    if (!body.items?.length || !body.customer?.fullName || !body.customer?.email || !body.address?.pincode) {
      return NextResponse.json(
        { error: "Missing required checkout items, customer, or address fields." },
        { status: 400 }
      );
    }

    const session = await createServerCheckoutSession({
      items: body.items,
      customer: body.customer,
      address: body.address,
      paymentMethod: body.paymentMethod ?? "upi",
    });

    return NextResponse.json(session, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to initialize checkout";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
