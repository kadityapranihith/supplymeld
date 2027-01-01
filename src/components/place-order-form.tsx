"use client";

import { useActionState, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { placeOrderAction, type ActionState } from "@/lib/actions/retailer";

const initialState: ActionState = { error: null };

export function PlaceOrderForm({
  distributorId,
  isAcceptingOrders,
}: {
  distributorId: string;
  isAcceptingOrders: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    placeOrderAction,
    initialState
  );
  const [orderText, setOrderText] = useState("");

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="distributorId" value={distributorId} />

      {!isAcceptingOrders && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
          This distributor is currently paused and not accepting new orders.
        </div>
      )}

      {state.error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          {state.error}
        </div>
      )}

      <div>
        <label
          htmlFor="orderText"
          className="block text-sm font-semibold text-slate-900 mb-2"
        >
          Your Order
        </label>

        <div className="mb-2.5 rounded-xl bg-teal-50/70 border border-teal-200/70 px-3.5 py-2.5 text-xs text-teal-900">
          <p className="font-semibold">Please write one item per line in this format:</p>
          <p className="mt-1 font-mono text-[12px] leading-relaxed text-teal-800">
            Paneer 2 pack
            <br />
            Milk 1L
          </p>
        </div>

        <textarea
          id="orderText"
          name="orderText"
          rows={6}
          required
          value={orderText}
          onChange={(e) => setOrderText(e.target.value)}
          disabled={!isAcceptingOrders || isPending}
          placeholder={"Paneer 2 pack\nMilk 1L\nCurd 500g"}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed focus:border-teal-600 disabled:bg-slate-100 disabled:text-slate-500 resize-y"
        />
        {state.fieldErrors?.orderText && (
          <p className="mt-1 text-xs text-rose-600">
            {state.fieldErrors.orderText}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={!isAcceptingOrders || isPending}
        className="w-full h-12 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 text-white text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Placing Order...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Place Order
          </>
        )}
      </button>

      <p className="text-center text-xs text-slate-500">
        Your distributor will check the order, assign the amount, and confirm it.
      </p>
    </form>
  );
}
