import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ClipboardList,
  IndianRupee,
  Store,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import {
  getCurrentAccount,
  getHomePathForRole,
  isSupabaseConfigured,
} from "@/lib/auth";
import { SupportContact } from "@/components/support-contact";

export default async function HomePage() {
  const account = await getCurrentAccount();
  if (account) {
    redirect(getHomePathForRole(account.profile.role));
  }

  const configured = isSupabaseConfigured();

  return (
    <main className="min-h-dvh flex flex-col bg-slate-50">
      <header className="w-full max-w-5xl mx-auto px-5 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Image
            src="/supplymeld-mark.png"
            alt="SupplyMeld"
            width={36}
            height={36}
            priority
            className="h-9 w-9 object-contain"
          />
          <span className="text-lg font-bold tracking-tight">
            <span className="text-teal-700">Supply</span>
            <span className="text-slate-600">Meld</span>
          </span>
        </div>

        <Link
          href="/login"
          className="text-sm font-semibold text-teal-700 hover:text-teal-800 px-3 py-1.5 rounded-lg hover:bg-teal-50 transition-colors"
        >
          Sign In
        </Link>
      </header>

      <section className="flex-1 w-full max-w-5xl mx-auto px-5 flex flex-col justify-center py-8 sm:py-14">
        {!configured && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-900">
              <p className="font-semibold">Supabase setup needed</p>
              <p className="mt-0.5 text-amber-800">
                Copy <code className="font-mono text-xs bg-amber-100 px-1 py-0.5 rounded">.env.example</code> to{" "}
                <code className="font-mono text-xs bg-amber-100 px-1 py-0.5 rounded">.env.local</code>, add your Supabase keys, and run{" "}
                <code className="font-mono text-xs bg-amber-100 px-1 py-0.5 rounded">supabase/schema.sql</code>.
              </p>
            </div>
          </div>
        )}

        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200/80 px-3 py-1 text-xs font-semibold text-teal-800 mb-4">
            Built for Local Retailers &amp; Distributors
          </span>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
            Simple daily orders. Clear amount, delivery &amp; payment status.
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Pick your distributor, type your order like{" "}
            <span className="font-medium text-slate-900">Paneer 2 pack</span>{" "}
            and <span className="font-medium text-slate-900">Milk 1L</span>, get
            the confirmed amount, and track delivery and payment separately.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              Create Account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center h-12 px-6 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-semibold transition-colors"
            >
              Sign In with Email
            </Link>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-3">
              <Store className="h-5 w-5" />
            </div>
            <h2 className="font-semibold text-slate-900">1. Send Order</h2>
            <p className="text-sm text-slate-600 mt-1">
              Open a distributor and type items line by line—fast and familiar,
              just like a message.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-3">
              <IndianRupee className="h-5 w-5" />
            </div>
            <h2 className="font-semibold text-slate-900">2. Confirm Amount</h2>
            <p className="text-sm text-slate-600 mt-1">
              Distributor checks the order, enters the total amount, and
              confirms it in one tap.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="h-10 w-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-3">
              <ClipboardList className="h-5 w-5" />
            </div>
            <h2 className="font-semibold text-slate-900">3. Track Status</h2>
            <p className="text-sm text-slate-600 mt-1">
              Delivery pending and payment pending stay separate—works whether
              paid before or after delivery.
            </p>
          </div>
        </div>
      </section>

      <footer className="w-full max-w-5xl mx-auto px-5 py-6 border-t border-slate-200/70">
        <SupportContact compact />
      </footer>
    </main>
  );
}
