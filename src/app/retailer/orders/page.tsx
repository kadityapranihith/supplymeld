import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getVerifiedUserId, requireRole } from "@/lib/auth";
import { getRetailerOrders } from "@/lib/queries/retailer";
import {
  OrderFilterList,
  type OrderCardItem,
} from "@/components/order-filter-list";

export default async function RetailerOrdersPage() {
  const userId = await getVerifiedUserId();
  if (!userId) {
    redirect("/login");
  }

  const [, orders] = await Promise.all([
    requireRole("RETAILER"),
    getRetailerOrders(userId),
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
    partyName: order.distributor.businessName,
    partyMeta: order.distributor.area ?? order.distributor.category,
    href: `/retailer/orders/${order.id}`,
  }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Orders
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Check amount confirmation, delivery, and payment status.
          </p>
        </div>

        <Link
          href="/retailer"
          className="shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Order
        </Link>
      </div>

      <OrderFilterList
        orders={items}
        emptyTitle="No orders in this filter"
        emptySubtitle="Orders you place with distributors will appear here."
      />
    </div>
  );
}
