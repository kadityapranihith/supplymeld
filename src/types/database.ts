export type UserRole = "RETAILER" | "DISTRIBUTOR";

export type OrderStatus = "AMOUNT_PENDING" | "CONFIRMED" | "CANCELLED";

export type DeliveryStatus = "PENDING" | "DELIVERED";

export type PaymentStatus = "PENDING" | "PAID";

export interface Profile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface RetailerProfile {
  user_id: string;
  shop_name: string;
  area: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
}

export interface DistributorProfile {
  user_id: string;
  business_name: string;
  category: string | null;
  area: string | null;
  is_accepting_orders: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderRecord {
  id: string;
  order_number: number;
  retailer_id: string;
  distributor_id: string;
  order_text: string;
  total_amount: number | null;
  distributor_note: string | null;
  order_status: OrderStatus;
  delivery_status: DeliveryStatus;
  payment_status: PaymentStatus;
  created_at: string;
  confirmed_at: string | null;
  delivered_at: string | null;
  paid_at: string | null;
  cancelled_at: string | null;
  updated_at: string;
}
