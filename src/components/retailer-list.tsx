"use client";

import { Mail, MapPin, Phone, Search, Store } from "lucide-react";
import { useMemo, useState } from "react";
import type { RetailerListing } from "@/lib/queries/distributor";
import { formatPhoneDisplay } from "@/lib/phone";

export function RetailerList({ retailers }: { retailers: RetailerListing[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return retailers;
    return retailers.filter(
      (r) =>
        r.shopName.toLowerCase().includes(q) ||
        r.ownerName.toLowerCase().includes(q) ||
        (r.area?.toLowerCase().includes(q) ?? false) ||
        (r.address?.toLowerCase().includes(q) ?? false)
    );
  }, [retailers, query]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search retailer by shop name, owner, or area..."
          className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs focus:border-teal-600"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
            <Store className="h-6 w-6" />
          </span>
          <p className="font-semibold text-slate-800">
            {retailers.length === 0
              ? "No retailers registered yet"
              : "No retailers match your search"}
          </p>
          <p className="text-sm text-slate-500 mt-1">
            {retailers.length === 0
              ? "Retailers who sign up on SupplyMeld will appear here."
              : "Try clearing the search box or searching another area."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((retailer) => (
            <div
              key={retailer.userId}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs"
            >
              <h2 className="font-bold text-slate-900">{retailer.shopName}</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {retailer.ownerName}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                {(retailer.area || retailer.address) && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {[retailer.area, retailer.address]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                )}
                {retailer.phone && (
                  <a
                    href={`tel:${retailer.phone}`}
                    className="inline-flex items-center gap-1 text-teal-700 hover:underline font-medium"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {formatPhoneDisplay(retailer.phone)}
                  </a>
                )}
                <a
                  href={`mailto:${retailer.email}`}
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
                >
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {retailer.email}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
