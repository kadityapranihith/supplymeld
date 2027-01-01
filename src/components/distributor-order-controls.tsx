"use client";

import { useActionState, useState, useTransition } from "react";
import {
  CheckCircle2,
  IndianRupee,
  Loader2,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import {
  cancelDistributorOrderAction,
  confirmOrderAction,
  setDeliveryStatusAction,
  setPaymentStatusAction,
  type DistributorActionState,
} from "@/lib/actions/distributor";
import type {
  DeliveryStatus,
  OrderStatus,
  PaymentStatus,
} from "@/types/database";
import { formatDateTime } from "@/lib/order-status";

const initialState: DistributorActionState = { error: null, success: null };

export function ConfirmOrderForm({ orderId }: { orderId: string }) {
  const [state, formAction, isPending] = useActionState(
    confirmOrderAction,
    initialState
  );
  const [totalAmount, setTotalAmount] = useState("");
  const [distributorNote, setDistributorNote] = useState("");

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="orderId" value={orderId} />

      {state.error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          {state.error}
        </div>
      )}

      {state.success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 flex items-center gap-2"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {state.success}
        </div>
      )}

      <div>
        <label
          htmlFor="totalAmount"
          className="block text-sm font-semibold text-slate-900 mb-1.5"
        >
          Total Amount (₹) <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <IndianRupee className="pointer-events-none h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="totalAmount"
            name="totalAmount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            required
            value={totalAmount}
            onChange={(e) => setTotalAmount(e.target.value)}
            placeholder="e.g. 450"
            className="w-full h-12 rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-base font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:border-teal-600"
          />
        </div>
        {state.fieldErrors?.totalAmount && (
          <p className="mt-1 text-xs text-rose-600">
            {state.fieldErrors.totalAmount}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="distributorNote"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Note / Price Breakdown{" "}
          <span className="text-slate-400 font-normal">(optional)</span>
        </label>
        <textarea
          id="distributorNote"
          name="distributorNote"
          rows={2}
          value={distributorNote}
          onChange={(e) => setDistributorNote(e.target.value)}
          placeholder="e.g. Paneer ₹360 (2x180), Milk ₹60. Delivery by 7 AM."
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600"
        />
        {state.fieldErrors?.distributorNote && (
          <p className="mt-1 text-xs text-rose-600">
            {state.fieldErrors.distributorNote}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full h-12 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-teal-700/60 text-white text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Confirming...
          </>
        ) : (
          <>
            <CheckCircle2 className="h-4 w-4" />
            Confirm Order &amp; Send Amount
          </>
        )}
      </button>
    </form>
  );
}

export function StatusToggleCards({
  orderId,
  deliveryStatus,
  paymentStatus,
  deliveredAt,
  paidAt,
}: {
  orderId: string;
  deliveryStatus: DeliveryStatus;
  paymentStatus: PaymentStatus;
  deliveredAt: string | null;
  paidAt: string | null;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isDeliveryPending, startDelivery] = useTransition();
  const [isPaymentPending, startPayment] = useTransition();

  function handleDeliveryToggle() {
    setError(null);
    const next: DeliveryStatus =
      deliveryStatus === "DELIVERED" ? "PENDING" : "DELIVERED";
    startDelivery(async () => {
      const res = await setDeliveryStatusAction(orderId, next);
      if (res.error) setError(res.error);
    });
  }

  function handlePaymentToggle() {
    setError(null);
    const next: PaymentStatus = paymentStatus === "PAID" ? "PENDING" : "PAID";
    startPayment(async () => {
      const res = await setPaymentStatusAction(orderId, next);
      if (res.error) setError(res.error);
    });
  }

  return (
    <div className="space-y-3">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Truck className="h-4 w-4 text-sky-600" />
              Delivery Status
            </div>
            <p className="mt-1.5 text-base font-bold text-slate-900">
              {deliveryStatus === "DELIVERED"
                ? "Delivered"
                : "Delivery Pending"}
            </p>
            {deliveredAt && (
              <p className="text-xs text-slate-500 mt-0.5">
                {formatDateTime(deliveredAt)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleDeliveryToggle}
            disabled={isDeliveryPending}
            className={`w-full h-10 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 ${
              deliveryStatus === "DELIVERED"
                ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                : "bg-sky-600 hover:bg-sky-700 text-white shadow-xs"
            }`}
          >
            {isDeliveryPending && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            )}
            {deliveryStatus === "DELIVERED"
              ? "Mark Delivery Pending"
              : "Mark as Delivered"}
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Wallet className="h-4 w-4 text-orange-600" />
              Payment Status
            </div>
            <p className="mt-1.5 text-base font-bold text-slate-900">
              {paymentStatus === "PAID" ? "Paid" : "Payment Pending"}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {paidAt
                ? formatDateTime(paidAt)
                : "Offline tracking (no online payment)"}
            </p>
          </div>

          <button
            type="button"
            onClick={handlePaymentToggle}
            disabled={isPaymentPending}
            className={`w-full h-10 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 ${
              paymentStatus === "PAID"
                ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
            }`}
          >
            {isPaymentPending && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            )}
            {paymentStatus === "PAID"
              ? "Mark Payment Pending"
              : "Mark as Paid"}
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Delivery and payment can be updated in any order—whether paid before or
        after delivery.
      </p>
    </div>
  );
}

export function DistributorCancelButton({
  orderId,
  orderStatus,
  deliveryStatus,
  paymentStatus,
}: {
  orderId: string;
  orderStatus: OrderStatus;
  deliveryStatus: DeliveryStatus;
  paymentStatus: PaymentStatus;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (orderStatus === "CANCELLED" || deliveryStatus === "DELIVERED") {
    return null;
  }

  function handleCancel() {
    setError(null);
    startTransition(async () => {
      const res = await cancelDistributorOrderAction(orderId);
      if (res.error) setError(res.error);
      else setConfirming(false);
    });
  }

  return (
    <div className="space-y-2">
      {error && (
        <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 text-sm font-semibold transition-colors cursor-pointer"
        >
          <XCircle className="h-4 w-4" />
          Cancel Order
        </button>
      ) : (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm font-medium text-rose-800">
            {paymentStatus === "PAID"
              ? "This order is marked Paid. Cancelling will reset its payment status and cannot be undone."
              : "Cancel this order? This cannot be undone."}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={isPending}
              className="h-9 px-3.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Keep Order
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Yes, Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
