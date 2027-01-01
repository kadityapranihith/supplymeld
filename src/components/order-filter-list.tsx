"use client";

import Link from "next/link";
import { ChevronRight, ClipboardList } from "lucide-react";
import { useMemo, useState } from "react";
import {
  ORDER_FILTER_TABS,
  countOrdersByFilter,
  formatCurrency,
  formatDateTime,
  formatOrderNumber,
  matchesOrderFilter,
  type OrderFilterKey,
  type OrderStatusFields,
} from "@/lib/order-status";
import { StatusBadges } from "@/components/status-badges";

export interface OrderCardItem extends OrderStatusFields {
  id: string;
  order_number: number;
  order_text: string;
  total_amount: number | null;
  created_at: string;
  partyName: string;
  partyMeta: string | null;
  href: string;
}

export function OrderFilterList({
  orders,
  emptyTitle,
  emptySubtitle,
  initialFilter = "ALL",
  controlledFilter,
  onFilterChange,
}: {
  orders: OrderCardItem[];
  emptyTitle: string;
  emptySubtitle: string;
  initialFilter?: OrderFilterKey;
  controlledFilter?: OrderFilterKey;
  onFilterChange?: (filter: OrderFilterKey) => void;
}) {
  const [internalFilter, setInternalFilter] =
    useState<OrderFilterKey>(initialFilter);

  const activeFilter = controlledFilter ?? internalFilter;

  function selectFilter(next: OrderFilterKey) {
    if (onFilterChange) {
      onFilterChange(next);
    } else {
      setInternalFilter(next);
    }
  }

  const counts = useMemo(() => countOrdersByFilter(orders), [orders]);

  const filtered = useMemo(
    () => orders.filter((order) => matchesOrderFilter(order, activeFilter)),
    [orders, activeFilter]
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {ORDER_FILTER_TABS.map((tab) => {
          const active = activeFilter === tab.key;
          const count = counts[tab.key];
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => selectFilter(tab.key)}
              className={`shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "border-teal-700 bg-teal-700 text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
            <ClipboardList className="h-6 w-6" />
          </span>
          <p className="font-semibold text-slate-800">{emptyTitle}</p>
          <p className="text-sm text-slate-500 mt-1">{emptySubtitle}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <Link
              key={order.id}
              href={order.href}
              className="block bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs hover:border-teal-300 hover:shadow-sm transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-700">
                      {formatOrderNumber(order.order_number)}
                    </span>
                    <span>·</span>
                    <span>{formatDateTime(order.created_at)}</span>
                  </div>

                  <h2 className="font-bold text-slate-900 mt-1 truncate">
                    {order.partyName}
                  </h2>

                  {order.partyMeta && (
                    <p className="text-xs text-slate-500 truncate">
                      {order.partyMeta}
                    </p>
                  )}

                  <p className="mt-2.5 text-sm text-slate-700 whitespace-pre-line line-clamp-2 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2">
                    {order.order_text}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <StatusBadges order={order} compact />
                    <span className="text-sm font-bold text-slate-900">
                      {order.total_amount === null
                        ? "Amount pending"
                        : formatCurrency(order.total_amount)}
                    </span>
                  </div>
                </div>

                <ChevronRight className="h-4.5 w-4.5 text-slate-300 group-hover:text-teal-700 transition-colors shrink-0 mt-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
