import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-dvh flex items-center justify-center p-5 bg-slate-50">
      <div className="max-w-sm w-full bg-white rounded-2xl border border-slate-200/80 p-7 text-center shadow-xs">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-4">
          <SearchX className="h-6 w-6" />
        </span>
        <h1 className="text-xl font-bold text-slate-900">Page not found</h1>
        <p className="text-sm text-slate-500 mt-1.5">
          The page or order you are looking for does not exist or you do not
          have access to it.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Go Home
        </Link>
      </div>
    </main>
  );
}
