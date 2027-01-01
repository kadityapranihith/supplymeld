import type {
  DeliveryStatus,
  OrderStatus,
  PaymentStatus,
} from "@/types/database";

export type OrderFilterKey =
  | "ALL"
  | "AMOUNT_PENDING"
  | "DELIVERY_PENDING"
  | "PAYMENT_PENDING"
  | "COMPLETED"
  | "CANCELLED";

export interface OrderStatusFields {
  order_status: OrderStatus;
  delivery_status: DeliveryStatus;
  payment_status: PaymentStatus;
}

export interface StatusBadgeSpec {
  key: string;
  label: string;
  tone: "amber" | "sky" | "orange" | "emerald" | "rose";
}

export const ORDER_FILTER_TABS: { key: OrderFilterKey; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "AMOUNT_PENDING", label: "Amount Pending" },
  { key: "DELIVERY_PENDING", label: "Delivery Pending" },
  { key: "PAYMENT_PENDING", label: "Payment Pending" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
];

export function matchesOrderFilter(
  order: OrderStatusFields,
  filter: OrderFilterKey
): boolean {
  switch (filter) {
    case "ALL":
      return true;
    case "AMOUNT_PENDING":
      return order.order_status === "AMOUNT_PENDING";
    case "DELIVERY_PENDING":
      return (
        order.order_status === "CONFIRMED" && order.delivery_status === "PENDING"
      );
    case "PAYMENT_PENDING":
      return (
        order.order_status === "CONFIRMED" && order.payment_status === "PENDING"
      );
    case "COMPLETED":
      return (
        order.order_status === "CONFIRMED" &&
        order.delivery_status === "DELIVERED" &&
        order.payment_status === "PAID"
      );
    case "CANCELLED":
      return order.order_status === "CANCELLED";
  }
}

export function getOrderStatusBadges(
  order: OrderStatusFields
): StatusBadgeSpec[] {
  if (order.order_status === "AMOUNT_PENDING") {
    return [
      {
        key: "amount-pending",
        label: "Amount Confirmation Pending",
        tone: "amber",
      },
    ];
  }

  if (order.order_status === "CANCELLED") {
    return [{ key: "cancelled", label: "Cancelled", tone: "rose" }];
  }

  const badges: StatusBadgeSpec[] = [];

  if (order.delivery_status === "DELIVERED") {
    badges.push({ key: "delivered", label: "Delivered", tone: "emerald" });
  } else {
    badges.push({
      key: "delivery-pending",
      label: "Delivery Pending",
      tone: "sky",
    });
  }

  if (order.payment_status === "PAID") {
    badges.push({ key: "paid", label: "Paid", tone: "emerald" });
  } else {
    badges.push({
      key: "payment-pending",
      label: "Payment Pending",
      tone: "orange",
    });
  }

  return badges;
}

export function countOrdersByFilter(
  orders: OrderStatusFields[]
): Record<OrderFilterKey, number> {
  return {
    ALL: orders.length,
    AMOUNT_PENDING: orders.filter((o) => matchesOrderFilter(o, "AMOUNT_PENDING"))
      .length,
    DELIVERY_PENDING: orders.filter((o) =>
      matchesOrderFilter(o, "DELIVERY_PENDING")
    ).length,
    PAYMENT_PENDING: orders.filter((o) =>
      matchesOrderFilter(o, "PAYMENT_PENDING")
    ).length,
    COMPLETED: orders.filter((o) => matchesOrderFilter(o, "COMPLETED")).length,
    CANCELLED: orders.filter((o) => matchesOrderFilter(o, "CANCELLED")).length,
  };
}

export function formatOrderNumber(orderNumber: number): string {
  return `ORD-${orderNumber}`;
}

export function formatCurrency(amount: number | string | null): string {
  if (amount === null || amount === undefined || amount === "") {
    return "Pending";
  }
  const num = Number(amount);
  if (!Number.isFinite(num)) return "Pending";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: Number.isInteger(num) ? 0 : 2,
  }).format(num);
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(date);
}
