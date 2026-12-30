import { NextResponse } from "next/server";
import { bulkMutateProducts } from "@/server/catalog-service";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      slugs?: string[];
      action?:
        | "set_active"
        | "set_draft"
        | "set_archived"
        | "feature"
        | "unfeature"
        | "delete";
    };

    if (!body.slugs?.length || !body.action) {
      return NextResponse.json(
        { error: "slugs array and action are required." },
        { status: 400 }
      );
    }

    const products = bulkMutateProducts(body.slugs, body.action);
    return NextResponse.json({ products, count: products.length });
  } catch {
    return NextResponse.json(
      { error: "Bulk update failed." },
      { status: 400 }
    );
  }
}
