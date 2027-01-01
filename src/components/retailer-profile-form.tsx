"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import {
  updateRetailerProfileAction,
  type ActionState,
} from "@/lib/actions/retailer";

const initialState: ActionState = { error: null, success: null };

export function RetailerProfileForm({
  email,
  name,
  phone,
  shopName,
  area,
  address,
}: {
  email: string;
  name: string;
  phone: string | null;
  shopName: string;
  area: string | null;
  address: string | null;
}) {
  const [state, formAction, isPending] = useActionState(
    updateRetailerProfileAction,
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
          htmlFor="shopName"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Shop Name <span className="text-rose-500">*</span>
        </label>
        <input
          id="shopName"
          name="shopName"
          type="text"
          required
          defaultValue={shopName}
          className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-teal-600"
        />
        {state.fieldErrors?.shopName && (
          <p className="mt-1 text-xs text-rose-600">
            {state.fieldErrors.shopName}
          </p>
        )}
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

      <div>
        <label
          htmlFor="address"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Shop Address{" "}
          <span className="text-slate-400 font-normal">(optional)</span>
        </label>
        <textarea
          id="address"
          name="address"
          rows={2}
          defaultValue={address ?? ""}
          placeholder="Street, landmark..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600"
        />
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
