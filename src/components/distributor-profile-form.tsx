"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import {
  updateDistributorProfileAction,
  type DistributorActionState,
} from "@/lib/actions/distributor";

const initialState: DistributorActionState = { error: null, success: null };

export function DistributorProfileForm({
  email,
  name,
  phone,
  businessName,
  category,
  area,
  isAcceptingOrders,
}: {
  email: string;
  name: string;
  phone: string | null;
  businessName: string;
  category: string | null;
  area: string | null;
  isAcceptingOrders: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    updateDistributorProfileAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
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

      <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 cursor-pointer">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Accepting New Orders
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Turn off temporarily if you are closed or out of stock.
          </p>
        </div>
        <input
          type="checkbox"
          name="isAcceptingOrders"
          defaultChecked={isAcceptingOrders}
          className="h-5 w-5 rounded accent-teal-700 cursor-pointer shrink-0"
        />
      </label>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Email Address
        </label>
        <input
          type="email"
          value={email}
          disabled
          className="w-full h-11 rounded-xl border border-slate-200 bg-slate-100 px-3.5 text-sm text-slate-500 cursor-not-allowed"
        />
      </div>

      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Your Name <span className="text-rose-500">*</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          defaultValue={name}
          className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600"
        />
        {state.fieldErrors?.name && (
          <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.name}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="businessName"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Business Name <span className="text-rose-500">*</span>
        </label>
        <input
          id="businessName"
          name="businessName"
          type="text"
          required
          defaultValue={businessName}
          className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600"
        />
        {state.fieldErrors?.businessName && (
          <p className="mt-1 text-xs text-rose-600">
            {state.fieldErrors.businessName}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Category{" "}
            <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            id="category"
            name="category"
            type="text"
            defaultValue={category ?? ""}
            placeholder="e.g. Dairy, Grocery"
            className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600"
          />
        </div>

        <div>
          <label
            htmlFor="area"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Area <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            id="area"
            name="area"
            type="text"
            defaultValue={area ?? ""}
            placeholder="e.g. Indiranagar"
            className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="phone"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Mobile Number{" "}
          <span className="text-slate-400 font-normal">(optional)</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          defaultValue={phone ?? ""}
          placeholder="e.g. 98765 43210"
          className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600"
        />
        {state.fieldErrors?.phone && (
          <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.phone}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full h-11 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-teal-700/60 text-white text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            Save Changes
          </>
        )}
      </button>
    </form>
  );
}
