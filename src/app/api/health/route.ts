import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "ShopSense AI Next.js Backend",
    integrations: {
      database: process.env.DATABASE_URL ? "configured" : "in-memory-fallback",
      ai: process.env.GEMINI_API_KEY ? "gemini-api" : "local-intent-engine",
      razorpay:
        process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
          ? "configured"
          : "sandbox-demo",
    },
    timestamp: new Date().toISOString(),
  });
}
