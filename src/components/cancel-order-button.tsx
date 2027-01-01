"use client";

import { useState, useTransition } from "react";
import { Loader2, XCircle } from "lucide-react";
import { cancelOrderAction } from "@/lib/actions/retailer";

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCancel() {
    setError(null);
    startTransition(async () => {
      const result = await cancelOrderAction(orderId);
      if (result.error) {
        setError(result.error);
      } else {
        setConfirming(false);
      }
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
            Cancel this order before confirmation?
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
