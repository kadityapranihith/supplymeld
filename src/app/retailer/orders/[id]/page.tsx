import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { z } from "zod";
import { getVerifiedUserId, requireRole } from "@/lib/auth";
import { getRetailerOrderById } from "@/lib/queries/retailer";
import {
  formatCurrency,
  formatDateTime,
  formatOrderNumber,
} from "@/lib/order-status";
import { formatPhoneDisplay } from "@/lib/phone";
import { StatusBadges } from "@/components/status-badges";
import { CancelOrderButton } from "@/components/cancel-order-button";

export default async function RetailerOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const userId = await getVerifiedUserId();
  if (!userId) {
    redirect("/login");
  }

  const [{ id }, { placed }] = await Promise.all([params, searchParams]);

  if (!z.string().uuid().safeParse(id).success) {
    await requireRole("RETAILER");
    notFound();
  }

  const [, order] = await Promise.all([
    requireRole("RETAILER"),
    getRetailerOrderById(id, userId),
  ]);
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <Link
        href="/retailer/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Orders
      </Link>

      {placed === "1" && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3"
        >
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-sm text-emerald-900">
            <p className="font-semibold">Order sent successfully!</p>
            <p className="text-emerald-800 mt-0.5">
              Waiting for {order.distributor.businessName} to check items and
              confirm the amount.
            </p>
          </div>
        </div>
      )}

      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-sm font-bold text-teal-800">
              {formatOrderNumber(order.order_number)}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Placed on {formatDateTime(order.created_at)}
            </p>
          </div>
          <StatusBadges order={order} />
        </div>

        <div className="border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Distributor
          </p>
          <p className="font-bold text-slate-900 mt-1">
            {order.distributor.businessName}
          </p>
          <p className="text-xs text-slate-500">{order.distributor.name}</p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
            {order.distributor.area && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {order.distributor.area}
              </span>
            )}
            {order.distributor.phone && (
              <a
                href={`tel:${order.distributor.phone}`}
                className="inline-flex items-center gap-1 text-teal-700 hover:underline font-medium"
              >
                <Phone className="h-3.5 w-3.5" />
                {formatPhoneDisplay(order.distributor.phone)}
              </a>
            )}
            <a
              href={`mailto:${order.distributor.email}`}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
            >
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              {order.distributor.email}
            </a>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
            Items Requested
          </p>
          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 text-sm text-slate-900 whitespace-pre-wrap leading-relaxed font-medium">
            {order.order_text}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-600">
              Total Amount
            </span>
            {order.total_amount !== null ? (
              <span className="text-2xl font-bold text-slate-900">
                {formatCurrency(order.total_amount)}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700">
                <Clock className="h-4 w-4" />
                Waiting for distributor
              </span>
            )}
          </div>

          {order.distributor_note && (
            <div className="mt-3 rounded-xl bg-teal-50/70 border border-teal-200/70 p-3.5">
              <p className="text-xs font-semibold text-teal-800">
                Note from Distributor
              </p>
              <p className="text-sm text-teal-950 mt-1 whitespace-pre-wrap">
                {order.distributor_note}
              </p>
            </div>
          )}
        </div>

        {order.order_status === "CONFIRMED" && (
          <div className="border-t border-slate-100 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200/80 p-3">
              <p className="text-slate-500 font-medium">Delivery Status</p>
              <p className="font-bold text-slate-900 mt-1 text-sm">
                {order.delivery_status === "DELIVERED"
                  ? "Delivered"
                  : "Delivery Pending"}
              </p>
              {order.delivered_at && (
                <p className="text-slate-500 mt-0.5">
                  {formatDateTime(order.delivered_at)}
                </p>
              )}
            </div>
            <div className="rounded-xl border border-slate-200/80 p-3">
              <p className="text-slate-500 font-medium">Payment Status</p>
              <p className="font-bold text-slate-900 mt-1 text-sm">
                {order.payment_status === "PAID"
                  ? "Paid"
                  : "Payment Pending"}
              </p>
              {order.paid_at && (
                <p className="text-slate-500 mt-0.5">
                  {formatDateTime(order.paid_at)}
                </p>
              )}
            </div>
          </div>
        )}

        {order.order_status === "CANCELLED" && order.cancelled_at && (
          <div className="border-t border-slate-100 pt-4 text-xs text-rose-700 font-medium">
            Cancelled on {formatDateTime(order.cancelled_at)}
          </div>
        )}

        {order.order_status === "AMOUNT_PENDING" && (
          <div className="border-t border-slate-100 pt-4">
            <CancelOrderButton orderId={order.id} />
          </div>
        )}
      </section>
    </div>
  );
}
