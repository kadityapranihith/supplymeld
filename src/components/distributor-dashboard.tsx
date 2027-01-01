"use client";

import { useMemo, useState } from "react";
import { IndianRupee, Truck, Wallet } from "lucide-react";
import {
  countOrdersByFilter,
  type OrderFilterKey,
} from "@/lib/order-status";
import {
  OrderFilterList,
  type OrderCardItem,
} from "@/components/order-filter-list";

export function DistributorDashboard({ orders }: { orders: OrderCardItem[] }) {
  const [activeFilter, setActiveFilter] = useState<OrderFilterKey>("ALL");
  const counts = useMemo(() => countOrdersByFilter(orders), [orders]);

  const cards: {
    key: OrderFilterKey;
    label: string;
    count: number;
    tone: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: "AMOUNT_PENDING",
      label: "Amount Pending",
      count: counts.AMOUNT_PENDING,
      tone: "text-amber-700 bg-amber-50 border-amber-200/80",
      icon: <IndianRupee className="h-4 w-4" />,
    },
    {
      key: "DELIVERY_PENDING",
      label: "Delivery Pending",
      count: counts.DELIVERY_PENDING,
      tone: "text-sky-700 bg-sky-50 border-sky-200/80",
      icon: <Truck className="h-4 w-4" />,
    },
    {
      key: "PAYMENT_PENDING",
      label: "Payment Pending",
      count: counts.PAYMENT_PENDING,
      tone: "text-orange-700 bg-orange-50 border-orange-200/80",
      icon: <Wallet className="h-4 w-4" />,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {cards.map((card) => {
          const selected = activeFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() =>
                setActiveFilter((prev) =>
                  prev === card.key ? "ALL" : card.key
                )
              }
              className={`rounded-2xl border p-3 sm:p-4 text-left transition-all cursor-pointer bg-white shadow-xs ${
                selected
                  ? "border-teal-600 ring-2 ring-teal-600/20"
                  : "border-slate-200/80 hover:border-slate-300"
              }`}
            >
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border mb-2 ${card.tone}`}
              >
                {card.icon}
              </span>
              <p className="text-xl sm:text-2xl font-bold text-slate-900 leading-none">
                {card.count}
              </p>
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-1 leading-tight">
                {card.label}
              </p>
            </button>
          );
        })}
      </div>

      <OrderFilterList
        orders={orders}
        controlledFilter={activeFilter}
        onFilterChange={setActiveFilter}
        emptyTitle="No orders in this filter"
        emptySubtitle="Orders sent by retailers will show up here."
      />
    </div>
  );
}
