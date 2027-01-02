import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import { z } from "zod";
import { getVerifiedUserId, requireRole } from "@/lib/auth";
import { getDistributorOrderById } from "@/lib/queries/distributor";
import {
  formatCurrency,
  formatDateTime,
  formatOrderNumber,
} from "@/lib/order-status";
import { formatPhoneDisplay } from "@/lib/phone";
import { StatusBadges } from "@/components/status-badges";
import {
  ConfirmOrderForm,
  DistributorCancelButton,
  StatusToggleCards,
} from "@/components/distributor-order-controls";

export default async function DistributorOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const userId = await getVerifiedUserId();
  if (!userId) {
    redirect("/login");
  }

  const { id } = await params;

  if (!z.string().uuid().safeParse(id).success) {
    await requireRole("DISTRIBUTOR");
    notFound();
  }

  const [, order] = await Promise.all([
    requireRole("DISTRIBUTOR"),
    getDistributorOrderById(id, userId),
  ]);
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <Link
        href="/distributor"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Orders
      </Link>

      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-sm font-bold text-teal-800">
              {formatOrderNumber(order.order_number)}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Received on {formatDateTime(order.created_at)}
            </p>
          </div>
          <StatusBadges order={order} />
        </div>

        <div className="border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Retailer Shop
          </p>
          <p className="font-bold text-slate-900 mt-1">
            {order.retailer.shopName}
          </p>
          <p className="text-xs text-slate-500">{order.retailer.name}</p>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
            {(order.retailer.area || order.retailer.address) && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {[order.retailer.area, order.retailer.address]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            )}
            {order.retailer.phone && (
              <a
                href={`tel:${order.retailer.phone}`}
                className="inline-flex items-center gap-1 text-teal-700 hover:underline font-medium"
              >
                <Phone className="h-3.5 w-3.5" />
                {formatPhoneDisplay(order.retailer.phone)}
              </a>
            )}
            <a
              href={`mailto:${order.retailer.email}`}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
            >
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              {order.retailer.email}
            </a>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
            Order Message
          </p>
          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 text-sm text-slate-900 whitespace-pre-wrap leading-relaxed font-medium">
            {order.order_text}
          </div>
        </div>

        {order.order_status === "AMOUNT_PENDING" && (
          <div className="border-t border-slate-100 pt-4">
            <ConfirmOrderForm orderId={order.id} />
          </div>
        )}

        {order.order_status === "CONFIRMED" && (
          <div className="border-t border-slate-100 pt-4 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-600">
                  Confirmed Amount
                </p>
                {order.confirmed_at && (
                  <p className="text-xs text-slate-400">
                    Confirmed {formatDateTime(order.confirmed_at)}
                  </p>
                )}
              </div>
              <span className="text-2xl font-bold text-slate-900">
                {formatCurrency(order.total_amount)}
              </span>
            </div>

            {order.distributor_note && (
              <div className="rounded-xl bg-teal-50/70 border border-teal-200/70 p-3.5">
                <p className="text-xs font-semibold text-teal-800">
                  Your Note
                </p>
                <p className="text-sm text-teal-950 mt-1 whitespace-pre-wrap">
                  {order.distributor_note}
                </p>
              </div>
            )}

            <StatusToggleCards
              orderId={order.id}
              deliveryStatus={order.delivery_status}
              paymentStatus={order.payment_status}
              deliveredAt={order.delivered_at}
              paidAt={order.paid_at}
            />
          </div>
        )}

        {order.order_status === "CANCELLED" && order.cancelled_at && (
          <div className="border-t border-slate-100 pt-4 text-xs text-rose-700 font-medium">
            Cancelled on {formatDateTime(order.cancelled_at)}
          </div>
        )}

        {order.order_status !== "CANCELLED" &&
          order.delivery_status === "PENDING" && (
            <div className="border-t border-slate-100 pt-4">
              <DistributorCancelButton
                orderId={order.id}
                orderStatus={order.order_status}
                deliveryStatus={order.delivery_status}
                paymentStatus={order.payment_status}
              />
            </div>
          )}
      </section>
    </div>
  );
}
