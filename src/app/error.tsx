"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { SupportContact } from "@/components/support-contact";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-dvh flex items-center justify-center p-5 bg-slate-50">
      <div className="max-w-sm w-full bg-white rounded-2xl border border-slate-200/80 p-7 text-center shadow-xs">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-4">
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h1 className="text-xl font-bold text-slate-900">
          Something went wrong
        </h1>
        <p className="text-sm text-slate-500 mt-1.5">
          Please check your connection and try again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Try Again
        </button>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <SupportContact compact />
        </div>
      </div>
    </main>
  );
}
