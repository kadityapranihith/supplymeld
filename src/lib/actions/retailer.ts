"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import {
  placeOrderSchema,
  retailerProfileUpdateSchema,
} from "@/lib/validation";

export interface ActionState {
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

export async function placeOrderAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const account = await requireRole("RETAILER");

  const parsed = placeOrderSchema.safeParse({
    distributorId: String(formData.get("distributorId") ?? ""),
    orderText: String(formData.get("orderText") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: "Please check your order message.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  const supabase = await createClient();

  const { data: dist } = await supabase
    .from("distributor_profiles")
    .select("user_id, is_accepting_orders")
    .eq("user_id", parsed.data.distributorId)
    .maybeSingle();

  if (!dist) {
    return { error: "Selected distributor was not found." };
  }

  if (!dist.is_accepting_orders) {
    return {
      error: "This distributor is currently not accepting new orders.",
    };
  }

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      retailer_id: account.userId,
      distributor_id: parsed.data.distributorId,
      order_text: parsed.data.orderText,
    })
    .select("id")
    .single<{ id: string }>();

  if (error || !order) {
    return {
      error: "Could not place order right now. Please try again.",
    };
  }

  revalidatePath("/retailer/orders");
  revalidatePath("/distributor");
  redirect(`/retailer/orders/${order.id}?placed=1`);
}

export async function cancelOrderAction(
  orderId: string
): Promise<{ error: string | null }> {
  const account = await requireRole("RETAILER");

  const idParsed = z.string().uuid().safeParse(orderId);
  if (!idParsed.success) {
    return { error: "Invalid order ID." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .update({
      order_status: "CANCELLED",
      cancelled_at: new Date().toISOString(),
    })
    .eq("id", idParsed.data)
    .eq("retailer_id", account.userId)
    .eq("order_status", "AMOUNT_PENDING")
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return {
      error:
        "Order could not be cancelled. Only orders awaiting amount confirmation can be cancelled.",
    };
  }

  revalidatePath("/retailer/orders");
  revalidatePath(`/retailer/orders/${idParsed.data}`);
  revalidatePath("/distributor");
  return { error: null };
}

export async function updateRetailerProfileAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const account = await requireRole("RETAILER");

  const parsed = retailerProfileUpdateSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    shopName: String(formData.get("shopName") ?? ""),
    area: String(formData.get("area") ?? ""),
    address: String(formData.get("address") ?? ""),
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

  const { error: shopError } = await supabase
    .from("retailer_profiles")
    .update({
      shop_name: parsed.data.shopName,
      area: parsed.data.area,
      address: parsed.data.address,
    })
    .eq("user_id", account.userId);

  if (shopError) {
    return { error: "Could not update shop details. Please try again." };
  }

  revalidatePath("/retailer", "layout");
  revalidatePath("/retailer/profile");
  return { error: null, success: "Profile updated successfully." };
}
