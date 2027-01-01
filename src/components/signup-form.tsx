"use client";

import { useActionState, useState } from "react";
import {
  Eye,
  EyeOff,
  Loader2,
  Store,
  Truck,
} from "lucide-react";
import { signupAction, type AuthActionState } from "@/lib/actions/auth";
import type { UserRole } from "@/types/database";

const initialState: AuthActionState = { error: null };

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(
    signupAction,
    initialState
  );
  const [role, setRole] = useState<UserRole>("RETAILER");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessOrShopName, setBusinessOrShopName] = useState("");
  const [area, setArea] = useState("");
  const [category, setCategory] = useState("");

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="role" value={role} />

      {state.error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          {state.error}
        </div>
      )}

      <div>
        <span className="block text-sm font-medium text-slate-700 mb-1.5">
          I am a
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setRole("RETAILER")}
            className={`flex items-center justify-center gap-2 h-11 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
              role === "RETAILER"
                ? "border-teal-700 bg-teal-50 text-teal-800 shadow-xs"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Store className="h-4 w-4" />
            Retailer
          </button>
          <button
            type="button"
            onClick={() => setRole("DISTRIBUTOR")}
            className={`flex items-center justify-center gap-2 h-11 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
              role === "DISTRIBUTOR"
                ? "border-teal-700 bg-teal-50 text-teal-800 shadow-xs"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Truck className="h-4 w-4" />
            Distributor
          </button>
        </div>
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
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Ramesh Kumar"
          className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600"
        />
        {state.fieldErrors?.name && (
          <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.name}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Email Address <span className="text-rose-500">*</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600"
        />
        {state.fieldErrors?.email && (
          <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.email}</p>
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
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="e.g. 98765 43210"
          className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600"
        />
        {state.fieldErrors?.phone && (
          <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.phone}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="businessOrShopName"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          {role === "RETAILER" ? "Shop Name" : "Business Name"}{" "}
          <span className="text-rose-500">*</span>
        </label>
        <input
          id="businessOrShopName"
          name="businessOrShopName"
          type="text"
          required
          value={businessOrShopName}
          onChange={(e) => setBusinessOrShopName(e.target.value)}
          placeholder={
            role === "RETAILER"
              ? "e.g. Lakshmi General Store"
              : "e.g. Sri Sai Dairy Distributors"
          }
          className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600"
        />
        {state.fieldErrors?.businessOrShopName && (
          <p className="mt-1 text-xs text-rose-600">
            {state.fieldErrors.businessOrShopName}
          </p>
        )}
      </div>

      <div className={role === "DISTRIBUTOR" ? "grid grid-cols-1 sm:grid-cols-2 gap-3" : ""}>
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
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="e.g. Indiranagar"
            className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600"
          />
        </div>

        {role === "DISTRIBUTOR" && (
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
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Dairy, Grocery"
              className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600"
            />
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          Password <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={6}
            placeholder="At least 6 characters"
            className="w-full h-11 rounded-xl border border-slate-300 bg-white pl-3.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        {state.fieldErrors?.password && (
          <p className="mt-1 text-xs text-rose-600">
            {state.fieldErrors.password}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full h-11 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-teal-700/60 text-white text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed mt-2"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Creating account...
          </>
        ) : (
          `Create ${role === "RETAILER" ? "Retailer" : "Distributor"} Account`
        )}
      </button>
    </form>
  );
}
