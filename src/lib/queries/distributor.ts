import { createClient } from "@/lib/supabase/server";
import type { OrderRecord } from "@/types/database";

export interface RetailerListing {
  userId: string;
  shopName: string;
  area: string | null;
  address: string | null;
  ownerName: string;
  email: string;
  phone: string | null;
}

interface RawRetailerRow {
  user_id: string;
  shop_name: string;
  area: string | null;
  address: string | null;
  profiles:
    | { name: string; email: string; phone: string | null }
    | { name: string; email: string; phone: string | null }[];
}

export async function getRetailers(): Promise<RetailerListing[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("retailer_profiles")
    .select(
      "user_id, shop_name, area, address, profiles!inner(name, email, phone)"
    )
    .order("shop_name", { ascending: true });

  if (error || !data) {
    if (error) console.error("getRetailers error:", error.message);
    return [];
  }

  return (data as unknown as RawRetailerRow[]).flatMap((row) => {
    const profile = unwrapOne(row.profiles);
    if (!profile) return [];
    return [
      {
        userId: row.user_id,
        shopName: row.shop_name,
        area: row.area,
        address: row.address,
        ownerName: profile.name,
        email: profile.email,
        phone: profile.phone,
      },
    ];
  });
}

export interface DistributorOrderView extends OrderRecord {
  retailer: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    shopName: string;
    area: string | null;
    address: string | null;
  };
}

function unwrapOne<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

interface RawDistributorOrderRow extends OrderRecord {
  retailer:
    | {
        id: string;
        name: string;
        email: string;
        phone: string | null;
        retailer_profiles:
          | { shop_name: string; area: string | null; address: string | null }
          | { shop_name: string; area: string | null; address: string | null }[];
      }
    | {
        id: string;
        name: string;
        email: string;
        phone: string | null;
        retailer_profiles:
          | { shop_name: string; area: string | null; address: string | null }
          | { shop_name: string; area: string | null; address: string | null }[];
      }[];
}

function mapDistributorOrder(
  row: RawDistributorOrderRow
): DistributorOrderView | null {
  const retailerProfile = unwrapOne(row.retailer);
  if (!retailerProfile) return null;
  const shop = unwrapOne(retailerProfile.retailer_profiles);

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
    retailer: {
      id: retailerProfile.id,
      name: retailerProfile.name,
      email: retailerProfile.email,
      phone: retailerProfile.phone,
      shopName: shop?.shop_name ?? retailerProfile.name,
      area: shop?.area ?? null,
      address: shop?.address ?? null,
    },
  };
}

const DISTRIBUTOR_ORDER_SELECT = `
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
  retailer:profiles!orders_retailer_id_fkey(
    id,
    name,
    email,
    phone,
    retailer_profiles(shop_name, area, address)
  )
`;

export async function getDistributorOrders(
  distributorId: string
): Promise<DistributorOrderView[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(DISTRIBUTOR_ORDER_SELECT)
    .eq("distributor_id", distributorId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) console.error("getDistributorOrders error:", error.message);
    return [];
  }

  return (data as unknown as RawDistributorOrderRow[]).flatMap((row) => {
    const mapped = mapDistributorOrder(row);
    return mapped ? [mapped] : [];
  });
}

export async function getDistributorOrderById(
  orderId: string,
  distributorId: string
): Promise<DistributorOrderView | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(DISTRIBUTOR_ORDER_SELECT)
    .eq("id", orderId)
    .eq("distributor_id", distributorId)
    .maybeSingle();

  if (error || !data) return null;
  return mapDistributorOrder(data as unknown as RawDistributorOrderRow);
}
