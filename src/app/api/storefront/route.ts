import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/server/auth-service";
import {
  DEFAULT_STOREFRONT,
  getStorefrontContent,
  updateStorefrontContent,
} from "@/server/store-data";
import { StorefrontContent } from "@/types";

export async function GET() {
  return NextResponse.json({ storefront: getStorefrontContent() });
}

export async function PATCH(req: Request) {
  const authorized = await isAdminAuthenticated();
  if (!authorized) {
    return NextResponse.json(
      { error: "Unauthorized. Unlock Admin Edit Mode first." },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as Partial<StorefrontContent> & {
      reset?: boolean;
    };

    if (body.reset) {
      const resetContent = updateStorefrontContent(DEFAULT_STOREFRONT);
      return NextResponse.json({ storefront: resetContent });
    }

    const updated = updateStorefrontContent(body);
    return NextResponse.json({ storefront: updated });
  } catch {
    return NextResponse.json(
      { error: "Invalid storefront update payload." },
      { status: 400 }
    );
  }
}
