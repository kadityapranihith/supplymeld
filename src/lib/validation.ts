import { z } from "zod";
import { normalizePhone } from "@/lib/phone";

const emailField = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Enter a valid email address")
  .transform((val) => val.toLowerCase());

const optionalPhoneField = z
  .string()
  .trim()
  .transform((val, ctx) => {
    if (val === "") return undefined;
    const normalized = normalizePhone(val);
    if (!normalized) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Enter a valid 10-digit mobile number (or leave blank)",
      });
      return z.NEVER;
    }
    return normalized;
  });

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required"),
});

export const signupSchema = z.object({
  role: z.enum(["RETAILER", "DISTRIBUTOR"], {
    message: "Please choose Retailer or Distributor",
  }),
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email: emailField,
  phone: optionalPhoneField,
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(72, "Password is too long"),
  businessOrShopName: z
    .string()
    .trim()
    .min(2, "Enter your shop or business name")
    .max(100),
  area: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((val) => (val ? val : undefined)),
  category: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((val) => (val ? val : undefined)),
});

export const placeOrderSchema = z.object({
  distributorId: z.string().uuid("Invalid distributor selected"),
  orderText: z
    .string()
    .trim()
    .min(3, "Please enter at least one item in your order")
    .max(2000, "Order message is too long (max 2000 characters)"),
});

export const confirmOrderSchema = z.object({
  orderId: z.string().uuid("Invalid order"),
  totalAmount: z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
    z.coerce
      .number({ message: "Enter a valid amount" })
      .finite("Enter a valid amount")
      .nonnegative("Amount cannot be negative")
      .max(99999999, "Amount is too large")
  ),
  distributorNote: z
    .string()
    .trim()
    .max(500, "Note is too long")
    .optional()
    .transform((val) => (val ? val : null)),
});

export const retailerProfileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: optionalPhoneField,
  shopName: z.string().trim().min(2, "Enter your shop name").max(100),
  area: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((val) => (val ? val : null)),
  address: z
    .string()
    .trim()
    .max(250)
    .optional()
    .transform((val) => (val ? val : null)),
});

export const distributorProfileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: optionalPhoneField,
  businessName: z.string().trim().min(2, "Enter your business name").max(100),
  category: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((val) => (val ? val : null)),
  area: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((val) => (val ? val : null)),
  isAcceptingOrders: z.boolean(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
