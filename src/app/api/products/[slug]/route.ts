import { NextResponse } from "next/server";
import {
  deleteProductBySlug,
  getProductBySlug,
  updateProductBySlug,
} from "@/server/catalog-service";
import { CategorySlug } from "@/types";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const data = getProductBySlug(slug);

  if (!data.product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = (await req.json()) as Partial<{
      name: string;
      brand: string;
      category: CategorySlug;
      price: number;
      originalPrice: number;
      stockCount: number;
      image: string;
      shortDescription: string;
      description: string;
      aiReason: string;
      featured: boolean;
      recommended: boolean;
    }>;

    const updated = updateProductBySlug(slug, body);
    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const removed = deleteProductBySlug(slug);

  if (!removed) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, slug });
}
