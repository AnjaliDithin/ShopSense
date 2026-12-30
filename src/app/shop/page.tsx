import React, { Suspense } from "react";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <ShopCatalogClient />
    </Suspense>
  );
}
