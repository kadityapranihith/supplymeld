"use client";

import Link from "next/link";
import { ChevronRight, MapPin, Phone, Search, Store } from "lucide-react";
import { useMemo, useState } from "react";
import type { DistributorListing } from "@/lib/queries/retailer";
import { formatPhoneDisplay } from "@/lib/phone";

export function DistributorList({
  distributors,
}: {
  distributors: DistributorListing[];
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return distributors;
    return distributors.filter(
      (d) =>
        d.businessName.toLowerCase().includes(q) ||
        (d.category?.toLowerCase().includes(q) ?? false) ||
        (d.area?.toLowerCase().includes(q) ?? false) ||
        d.ownerName.toLowerCase().includes(q)
    );
  }, [distributors, query]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search distributor by name, category, or area..."
          className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs focus:border-teal-600"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
            <Store className="h-6 w-6" />
          </span>
          <p className="font-semibold text-slate-800">
            {distributors.length === 0
              ? "No distributors registered yet"
              : "No distributors match your search"}
          </p>
          <p className="text-sm text-slate-500 mt-1">
            {distributors.length === 0
              ? "Ask your distributor to sign up as a Distributor to start receiving orders."
              : "Try clearing the search box or searching another area."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((dist) => (
            <Link
              key={dist.userId}
              href={`/retailer/distributors/${dist.userId}`}
              className="block bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs hover:border-teal-300 hover:shadow-sm transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-slate-900 truncate">
                      {dist.businessName}
                    </h2>
                    {dist.category && (
                      <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
                        {dist.category}
                      </span>
                    )}
                    {!dist.isAcceptingOrders && (
                      <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        Paused
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 mt-1">
                    {dist.ownerName}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    {dist.area && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {dist.area}
                      </span>
                    )}
                    {dist.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {formatPhoneDisplay(dist.phone)}
                      </span>
                    )}
                  </div>
                </div>

                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400 group-hover:bg-teal-50 group-hover:text-teal-700 transition-colors self-center">
                  <ChevronRight className="h-4.5 w-4.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
