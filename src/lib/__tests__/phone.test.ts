import { describe, expect, it } from "vitest";
import { formatPhoneDisplay, normalizePhone } from "@/lib/phone";

describe("normalizePhone", () => {
  it("normalizes 10-digit Indian numbers to E.164", () => {
    expect(normalizePhone("9876543210")).toBe("+919876543210");
    expect(normalizePhone("98765 43210")).toBe("+919876543210");
    expect(normalizePhone("098765-43210")).toBe("+919876543210");
  });

  it("preserves explicit international numbers", () => {
    expect(normalizePhone("+91 98765 43210")).toBe("+919876543210");
    expect(normalizePhone("+1 (415) 555-0199")).toBe("+14155550199");
  });

  it("rejects empty or invalid inputs", () => {
    expect(normalizePhone("")).toBeNull();
    expect(normalizePhone("12345")).toBeNull();
    expect(normalizePhone("abc9876543")).toBeNull();
  });
});

describe("formatPhoneDisplay", () => {
  it("formats +91 numbers cleanly", () => {
    expect(formatPhoneDisplay("+919876543210")).toBe("+91 98765 43210");
  });

  it("returns non-Indian numbers trimmed", () => {
    expect(formatPhoneDisplay(" +14155550199 ")).toBe("+14155550199");
  });
});
