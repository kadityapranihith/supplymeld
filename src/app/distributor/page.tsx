import { redirect } from "next/navigation";
import { getVerifiedUserId, requireRole } from "@/lib/auth";
import { getDistributorOrders } from "@/lib/queries/distributor";
import { DistributorDashboard } from "@/components/distributor-dashboard";
import type { OrderCardItem } from "@/components/order-filter-list";

export default async function DistributorHomePage() {
  const userId = await getVerifiedUserId();
  if (!userId) {
    redirect("/login");
  }

  const [, orders] = await Promise.all([
    requireRole("DISTRIBUTOR"),
    getDistributorOrders(userId),
  ]);

  const items: OrderCardItem[] = orders.map((order) => ({
    id: order.id,
    order_number: order.order_number,
    order_text: order.order_text,
    total_amount: order.total_amount,
    created_at: order.created_at,
    order_status: order.order_status,
    delivery_status: order.delivery_status,
    payment_status: order.payment_status,
    partyName: order.retailer.shopName,
    partyMeta: order.retailer.area ?? order.retailer.name,
    href: `/distributor/orders/${order.id}`,
  }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Incoming Orders
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Confirm order amounts and update delivery or payment separately.
        </p>
      </div>

      <DistributorDashboard orders={items} />
    </div>
  );
}
