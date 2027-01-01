import { describe, expect, it } from "vitest";
import {
  confirmOrderSchema,
  distributorProfileUpdateSchema,
  loginSchema,
  placeOrderSchema,
  retailerProfileUpdateSchema,
  signupSchema,
} from "@/lib/validation";

describe("auth validation schemas", () => {
  it("normalizes login email to lowercase", () => {
    const res = loginSchema.safeParse({
      email: "  Shop@Example.COM ",
      password: "secret",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.email).toBe("shop@example.com");
    }
  });

  it("allows signup without phone number", () => {
    const res = signupSchema.safeParse({
      role: "RETAILER",
      name: "Ramesh",
      email: "ramesh@example.com",
      phone: "",
      password: "password123",
      businessOrShopName: "Lakshmi Store",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.phone).toBeUndefined();
    }
  });

  it("normalizes optional phone when provided on signup", () => {
    const res = signupSchema.safeParse({
      role: "DISTRIBUTOR",
      name: "Suresh",
      email: "suresh@example.com",
      phone: "98765 43210",
      password: "password123",
      businessOrShopName: "Sai Dairy",
      category: "Dairy",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.phone).toBe("+919876543210");
    }
  });

  it("rejects invalid optional phone on signup", () => {
    const res = signupSchema.safeParse({
      role: "RETAILER",
      name: "Ramesh",
      email: "ramesh@example.com",
      phone: "123",
      password: "password123",
      businessOrShopName: "Lakshmi Store",
    });
    expect(res.success).toBe(false);
  });
});

describe("order and profile validation schemas", () => {
  it("accepts simple multi-line order text", () => {
    const res = placeOrderSchema.safeParse({
      distributorId: "11111111-1111-4111-8111-111111111111",
      orderText: "Paneer 2 pack\nMilk 1L",
    });
    expect(res.success).toBe(true);
  });

  it("coerces string amount in confirmOrderSchema", () => {
    const res = confirmOrderSchema.safeParse({
      orderId: "11111111-1111-4111-8111-111111111111",
      totalAmount: "450.50",
      distributorNote: "",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.totalAmount).toBe(450.5);
      expect(res.data.distributorNote).toBeNull();
    }
  });

  it("rejects empty or negative totalAmount", () => {
    expect(
      confirmOrderSchema.safeParse({
        orderId: "11111111-1111-4111-8111-111111111111",
        totalAmount: "",
      }).success
    ).toBe(false);

    expect(
      confirmOrderSchema.safeParse({
        orderId: "11111111-1111-4111-8111-111111111111",
        totalAmount: -10,
      }).success
    ).toBe(false);
  });

  it("validates retailer and distributor profile updates", () => {
    expect(
      retailerProfileUpdateSchema.safeParse({
        name: "Ramesh",
        phone: "",
        shopName: "Lakshmi Store",
        area: "",
        address: "",
      }).success
    ).toBe(true);

    expect(
      distributorProfileUpdateSchema.safeParse({
        name: "Suresh",
        phone: "9876543210",
        businessName: "Sai Dairy",
        category: "Dairy",
        area: "MG Road",
        isAcceptingOrders: false,
      }).success
    ).toBe(true);
  });
});
