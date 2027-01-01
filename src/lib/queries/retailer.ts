import { createClient } from "@/lib/supabase/server";
import type { OrderRecord } from "@/types/database";

export interface DistributorListing {
  userId: string;
  businessName: string;
  category: string | null;
  area: string | null;
  isAcceptingOrders: boolean;
  ownerName: string;
  email: string;
  phone: string | null;
}

export interface RetailerOrderView extends OrderRecord {
  distributor: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    businessName: string;
    category: string | null;
    area: string | null;
  };
}

function unwrapOne<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

interface RawDistributorRow {
  user_id: string;
  business_name: string;
  category: string | null;
  area: string | null;
  is_accepting_orders: boolean;
  profiles:
    | { name: string; email: string; phone: string | null }
    | { name: string; email: string; phone: string | null }[];
}

export async function getDistributors(): Promise<DistributorListing[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("distributor_profiles")
    .select(
      "user_id, business_name, category, area, is_accepting_orders, profiles!inner(name, email, phone)"
    )
    .order("is_accepting_orders", { ascending: false })
    .order("business_name", { ascending: true });

  if (error || !data) {
    if (error) console.error("getDistributors error:", error.message);
    return [];
  }

  return (data as unknown as RawDistributorRow[]).flatMap((row) => {
    const profile = unwrapOne(row.profiles);
    if (!profile) return [];
    return [
      {
        userId: row.user_id,
        businessName: row.business_name,
        category: row.category,
        area: row.area,
        isAcceptingOrders: row.is_accepting_orders,
        ownerName: profile.name,
        email: profile.email,
        phone: profile.phone,
      },
    ];
  });
}

export async function getDistributorById(
  distributorId: string
): Promise<DistributorListing | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("distributor_profiles")
    .select(
      "user_id, business_name, category, area, is_accepting_orders, profiles!inner(name, email, phone)"
    )
    .eq("user_id", distributorId)
    .maybeSingle();

  if (error || !data) return null;

  const row = data as unknown as RawDistributorRow;
  const profile = unwrapOne(row.profiles);
  if (!profile) return null;

  return {
    userId: row.user_id,
    businessName: row.business_name,
    category: row.category,
    area: row.area,
    isAcceptingOrders: row.is_accepting_orders,
    ownerName: profile.name,
    email: profile.email,
    phone: profile.phone,
  };
}

interface RawRetailerOrderRow extends OrderRecord {
  distributor:
    | {
        id: string;
        name: string;
        email: string;
        phone: string | null;
        distributor_profiles:
          | { business_name: string; category: string | null; area: string | null }
          | { business_name: string; category: string | null; area: string | null }[];
      }
    | {
        id: string;
        name: string;
        email: string;
        phone: string | null;
        distributor_profiles:
          | { business_name: string; category: string | null; area: string | null }
          | { business_name: string; category: string | null; area: string | null }[];
      }[];
}

function mapRetailerOrder(row: RawRetailerOrderRow): RetailerOrderView | null {
  const distProfile = unwrapOne(row.distributor);
  if (!distProfile) return null;
  const business = unwrapOne(distProfile.distributor_profiles);

  return {
    id: row.id,
    order_number: row.order_number,
    retailer_id: row.retailer_id,
    distributor_id: row.distributor_id,
    order_text: row.order_text,
    total_amount: row.total_amount === null ? null : Number(row.total_amount),
    distributor_note: row.distributor_note,
    order_status: row.order_status,
    delivery_status: row.delivery_status,
    payment_status: row.payment_status,
    created_at: row.created_at,
    confirmed_at: row.confirmed_at,
    delivered_at: row.delivered_at,
    paid_at: row.paid_at,
    cancelled_at: row.cancelled_at,
    updated_at: row.updated_at,
    distributor: {
      id: distProfile.id,
      name: distProfile.name,
      email: distProfile.email,
      phone: distProfile.phone,
      businessName: business?.business_name ?? distProfile.name,
      category: business?.category ?? null,
      area: business?.area ?? null,
    },
  };
}

const RETAILER_ORDER_SELECT = `
  id,
  order_number,
  retailer_id,
  distributor_id,
  order_text,
  total_amount,
  distributor_note,
  order_status,
  delivery_status,
  payment_status,
  created_at,
  confirmed_at,
  delivered_at,
  paid_at,
  cancelled_at,
  updated_at,
  distributor:profiles!orders_distributor_id_fkey(
    id,
    name,
    email,
    phone,
    distributor_profiles(business_name, category, area)
  )
`;

export async function getRetailerOrders(
  retailerId: string
): Promise<RetailerOrderView[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(RETAILER_ORDER_SELECT)
    .eq("retailer_id", retailerId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) console.error("getRetailerOrders error:", error.message);
    return [];
  }

  return (data as unknown as RawRetailerOrderRow[]).flatMap((row) => {
    const mapped = mapRetailerOrder(row);
    return mapped ? [mapped] : [];
  });
}

export async function getRetailerOrderById(
  orderId: string,
  retailerId: string
): Promise<RetailerOrderView | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(RETAILER_ORDER_SELECT)
    .eq("id", orderId)
    .eq("retailer_id", retailerId)
    .maybeSingle();

  if (error || !data) return null;
  return mapRetailerOrder(data as unknown as RawRetailerOrderRow);
}
