import { HomeClient } from "@/components/home/HomeClient";
import { getStoreProducts } from "@/server/store-data";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const products = getStoreProducts().filter(
    (p) => (p.status ?? "active") === "active"
  );
  return <HomeClient initialProducts={products} />;
}
