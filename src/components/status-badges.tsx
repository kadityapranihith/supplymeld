import {
  getOrderStatusBadges,
  type OrderStatusFields,
  type StatusBadgeSpec,
} from "@/lib/order-status";

const TONE_CLASSES: Record<StatusBadgeSpec["tone"], string> = {
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  sky: "bg-sky-50 text-sky-800 border-sky-200",
  orange: "bg-orange-50 text-orange-800 border-orange-200",
  emerald: "bg-emerald-50 text-emerald-800 border-emerald-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
};

const DOT_CLASSES: Record<StatusBadgeSpec["tone"], string> = {
  amber: "bg-amber-500",
  sky: "bg-sky-500",
  orange: "bg-orange-500",
  emerald: "bg-emerald-500",
  rose: "bg-rose-500",
};

export function StatusBadges({
  order,
  compact = false,
}: {
  order: OrderStatusFields;
  compact?: boolean;
}) {
  const badges = getOrderStatusBadges(order);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {badges.map((badge) => (
        <span
          key={badge.key}
          className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${
            compact ? "px-2.5 py-0.5 text-[11px]" : "px-3 py-1 text-xs"
          } ${TONE_CLASSES[badge.tone]}`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[badge.tone]}`}
          />
          {badge.label}
        </span>
      ))}
    </div>
  );
}
