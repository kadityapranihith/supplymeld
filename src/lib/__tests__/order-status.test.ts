import { describe, expect, it } from "vitest";
import {
  countOrdersByFilter,
  formatCurrency,
  formatOrderNumber,
  getOrderStatusBadges,
  matchesOrderFilter,
  type OrderStatusFields,
} from "@/lib/order-status";

const amountPending: OrderStatusFields = {
  order_status: "AMOUNT_PENDING",
  delivery_status: "PENDING",
  payment_status: "PENDING",
};

const bothPending: OrderStatusFields = {
  order_status: "CONFIRMED",
  delivery_status: "PENDING",
  payment_status: "PENDING",
};

const paidBeforeDelivery: OrderStatusFields = {
  order_status: "CONFIRMED",
  delivery_status: "PENDING",
  payment_status: "PAID",
};

const deliveredPaymentPending: OrderStatusFields = {
  order_status: "CONFIRMED",
  delivery_status: "DELIVERED",
  payment_status: "PENDING",
};

const completed: OrderStatusFields = {
  order_status: "CONFIRMED",
  delivery_status: "DELIVERED",
  payment_status: "PAID",
};

const cancelled: OrderStatusFields = {
  order_status: "CANCELLED",
  delivery_status: "PENDING",
  payment_status: "PENDING",
};

describe("getOrderStatusBadges", () => {
  it("shows Amount Confirmation Pending before distributor confirms", () => {
    expect(getOrderStatusBadges(amountPending).map((b) => b.label)).toEqual([
      "Amount Confirmation Pending",
    ]);
  });

  it("shows independent Delivery Pending and Payment Pending badges", () => {
    expect(getOrderStatusBadges(bothPending).map((b) => b.label)).toEqual([
      "Delivery Pending",
      "Payment Pending",
    ]);
  });

  it("supports paid before delivery", () => {
    expect(
      getOrderStatusBadges(paidBeforeDelivery).map((b) => b.label)
    ).toEqual(["Delivery Pending", "Paid"]);
  });

  it("supports delivered with payment pending", () => {
    expect(
      getOrderStatusBadges(deliveredPaymentPending).map((b) => b.label)
    ).toEqual(["Delivered", "Payment Pending"]);
  });

  it("shows Delivered and Paid when completed", () => {
    expect(getOrderStatusBadges(completed).map((b) => b.label)).toEqual([
      "Delivered",
      "Paid",
    ]);
  });

  it("shows Cancelled", () => {
    expect(getOrderStatusBadges(cancelled).map((b) => b.label)).toEqual([
      "Cancelled",
    ]);
  });
});

describe("matchesOrderFilter and countOrdersByFilter", () => {
  const all = [
    amountPending,
    bothPending,
    paidBeforeDelivery,
    deliveredPaymentPending,
    completed,
    cancelled,
  ];

  it("counts every filter accurately with independent delivery/payment", () => {
    expect(countOrdersByFilter(all)).toEqual({
      ALL: 6,
      AMOUNT_PENDING: 1,
      DELIVERY_PENDING: 2, // bothPending + paidBeforeDelivery
      PAYMENT_PENDING: 2, // bothPending + deliveredPaymentPending
      COMPLETED: 1,
      CANCELLED: 1,
    });
  });

  it("does not include cancelled or unconfirmed orders in delivery/payment filters", () => {
    expect(matchesOrderFilter(amountPending, "DELIVERY_PENDING")).toBe(false);
    expect(matchesOrderFilter(amountPending, "PAYMENT_PENDING")).toBe(false);
    expect(matchesOrderFilter(cancelled, "DELIVERY_PENDING")).toBe(false);
    expect(matchesOrderFilter(cancelled, "PAYMENT_PENDING")).toBe(false);
  });
});

describe("formatting helpers", () => {
  it("formats order numbers and INR amounts", () => {
    expect(formatOrderNumber(1001)).toBe("ORD-1001");
    expect(formatCurrency(null)).toBe("Pending");
    expect(formatCurrency(450)).toContain("450");
    expect(formatCurrency(1250.5)).toContain("1,250.5");
  });
});
