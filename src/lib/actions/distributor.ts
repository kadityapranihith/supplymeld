"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import {
  confirmOrderSchema,
  distributorProfileUpdateSchema,
} from "@/lib/validation";
import type { DeliveryStatus, PaymentStatus } from "@/types/database";

export interface DistributorActionState {
  error: string | null;
  success?: string | null;
  fieldErrors?: Record<string, string>;
}

function extractFieldErrors(
  issues: { path: PropertyKey[]; message: string }[]
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

function revalidateOrderPaths(orderId: string) {
  revalidatePath("/distributor");
  revalidatePath(`/distributor/orders/${orderId}`);
  revalidatePath("/retailer/orders");
  revalidatePath(`/retailer/orders/${orderId}`);
}

export async function confirmOrderAction(
  _prevState: DistributorActionState,
  formData: FormData
): Promise<DistributorActionState> {
  const account = await requireRole("DISTRIBUTOR");

  const parsed = confirmOrderSchema.safeParse({
    orderId: String(formData.get("orderId") ?? ""),
    totalAmount: formData.get("totalAmount"),
    distributorNote: String(formData.get("distributorNote") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: "Please check the entered amount and note.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .update({
      order_status: "CONFIRMED",
      total_amount: parsed.data.totalAmount,
      distributor_note: parsed.data.distributorNote,
      confirmed_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.orderId)
    .eq("distributor_id", account.userId)
    .eq("order_status", "AMOUNT_PENDING")
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return {
      error: "Could not confirm order. It may already be confirmed or cancelled.",
    };
  }

  revalidateOrderPaths(parsed.data.orderId);
  return { error: null, success: "Amount saved and order confirmed." };
}

export async function setDeliveryStatusAction(
  orderId: string,
  nextStatus: DeliveryStatus
): Promise<{ error: string | null }> {
  const account = await requireRole("DISTRIBUTOR");

  if (
    !z.string().uuid().safeParse(orderId).success ||
    (nextStatus !== "PENDING" && nextStatus !== "DELIVERED")
  ) {
    return { error: "Invalid request." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .update({
      delivery_status: nextStatus,
      delivered_at: nextStatus === "DELIVERED" ? new Date().toISOString() : null,
    })
    .eq("id", orderId)
    .eq("distributor_id", account.userId)
    .eq("order_status", "CONFIRMED")
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return { error: "Could not update delivery status." };
  }

  revalidateOrderPaths(orderId);
  return { error: null };
}

export async function setPaymentStatusAction(
  orderId: string,
  nextStatus: PaymentStatus
): Promise<{ error: string | null }> {
  const account = await requireRole("DISTRIBUTOR");

  if (
    !z.string().uuid().safeParse(orderId).success ||
    (nextStatus !== "PENDING" && nextStatus !== "PAID")
  ) {
    return { error: "Invalid request." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .update({
      payment_status: nextStatus,
      paid_at: nextStatus === "PAID" ? new Date().toISOString() : null,
    })
    .eq("id", orderId)
    .eq("distributor_id", account.userId)
    .eq("order_status", "CONFIRMED")
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return { error: "Could not update payment status." };
  }

  revalidateOrderPaths(orderId);
  return { error: null };
}

export async function cancelDistributorOrderAction(
  orderId: string
): Promise<{ error: string | null }> {
  const account = await requireRole("DISTRIBUTOR");

  if (!z.string().uuid().safeParse(orderId).success) {
    return { error: "Invalid order ID." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .update({
      order_status: "CANCELLED",
      delivery_status: "PENDING",
      payment_status: "PENDING",
      cancelled_at: new Date().toISOString(),
    })
    .eq("id", orderId)
    .eq("distributor_id", account.userId)
    .neq("order_status", "CANCELLED")
    .eq("delivery_status", "PENDING")
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return {
      error: "Only undelivered orders can be cancelled.",
    };
  }

  revalidateOrderPaths(orderId);
  return { error: null };
}

export async function updateDistributorProfileAction(
  _prevState: DistributorActionState,
  formData: FormData
): Promise<DistributorActionState> {
  const account = await requireRole("DISTRIBUTOR");

  const parsed = distributorProfileUpdateSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    businessName: String(formData.get("businessName") ?? ""),
    category: String(formData.get("category") ?? ""),
    area: String(formData.get("area") ?? ""),
    isAcceptingOrders: formData.get("isAcceptingOrders") === "on",
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  const supabase = await createClient();

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      name: parsed.data.name,
      phone: parsed.data.phone ?? null,
    })
    .eq("id", account.userId);

  if (profileError) {
    return {
      error: profileError.message.toLowerCase().includes("infinite recursion")
        ? "Please run supabase/migration_fix_profiles_rls.sql in Supabase SQL Editor first."
        : "Could not update profile. Please try again.",
    };
  }

  const { error: distError } = await supabase
    .from("distributor_profiles")
    .update({
      business_name: parsed.data.businessName,
      category: parsed.data.category,
      area: parsed.data.area,
      is_accepting_orders: parsed.data.isAcceptingOrders,
    })
    .eq("user_id", account.userId);

  if (distError) {
    return { error: "Could not update business details. Please try again." };
  }

  revalidatePath("/distributor", "layout");
  revalidatePath("/distributor/profile");
  revalidatePath("/retailer");
  return { error: null, success: "Business profile updated successfully." };
}
