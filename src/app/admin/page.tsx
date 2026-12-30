import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { listAllOrders } from "@/server/order-service";
import { getStoreProducts } from "@/server/store-data";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  const products = getStoreProducts();
  const orders = listAllOrders();

  return (
    <AdminDashboardClient
      initialProducts={products}
      initialOrders={orders}
    />
  );
}
