import { NextRequest, NextResponse } from "next/server";
import { createProduct, CreateProductInput, queryProducts } from "@/server/catalog-service";
import { ProductStatus } from "@/types";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const brandsParam = sp.get("brands");

  const result = queryProducts({
    q: sp.get("q") ?? undefined,
    category: sp.get("category") ?? undefined,
    brands: brandsParam ? brandsParam.split(",").filter(Boolean) : undefined,
    maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
    minRating: sp.get("minRating") ? Number(sp.get("minRating")) : undefined,
    inStockOnly: sp.get("inStock") === "true",
    dealsOnly: sp.get("deals") === "true",
    includeDrafts: sp.get("includeDrafts") === "true",
    status: (sp.get("status") as ProductStatus) ?? undefined,
    sort: (sp.get("sort") as "ai" | "price-asc" | "price-desc" | "rating" | "discount") ?? "ai",
    page: sp.get("page") ? Number(sp.get("page")) : 1,
    limit: sp.get("limit") ? Number(sp.get("limit")) : 12,
  });

  return NextResponse.json(result);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<CreateProductInput>;
    if (!body.name?.trim() || !body.category || !body.price || body.price <= 0) {
      return NextResponse.json(
        { error: "Product name, category, and positive INR price are required." },
        { status: 400 }
      );
    }

    const product = createProduct({
      name: body.name,
      sku: body.sku,
      status: body.status,
      brand: body.brand ?? "ShopSense Select",
      category: body.category,
      price: Number(body.price),
      originalPrice: body.originalPrice ? Number(body.originalPrice) : undefined,
      costPrice: body.costPrice !== undefined ? Number(body.costPrice) : undefined,
      stockCount: body.stockCount !== undefined ? Number(body.stockCount) : 15,
      image: body.image,
      shortDescription: body.shortDescription ?? "Curated smart commerce essential.",
      description: body.description,
      aiReason: body.aiReason,
      tags: body.tags,
      sizes: body.sizes,
      specs: body.specs,
      featured: body.featured,
      recommended: body.recommended,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 400 }
    );
  }
}
