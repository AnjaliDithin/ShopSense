import { NextResponse } from "next/server";
import { listAllOrders } from "@/server/order-service";

export async function GET() {
  const orders = listAllOrders();
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  return NextResponse.json({
    orders,
    totalOrders: orders.length,
    totalRevenue,
  });
}
