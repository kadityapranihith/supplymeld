import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type {
  DistributorProfile,
  Profile,
  RetailerProfile,
  UserRole,
} from "@/types/database";

export interface AuthenticatedAccount {
  userId: string;
  profile: Profile;
  retailerProfile: RetailerProfile | null;
  distributorProfile: DistributorProfile | null;
}

export function getHomePathForRole(role: UserRole): string {
  return role === "DISTRIBUTOR" ? "/distributor" : "/retailer";
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/**
 * Fetches the verified Supabase user (via auth.getUser()) and their profile records.
 * Returns null if unauthenticated or if Supabase env vars are not configured yet.
 */
export async function getCurrentAccount(): Promise<AuthenticatedAccount | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single<Profile>();

  if (profileError || !profile) return null;

  if (profile.role === "RETAILER") {
    const { data: retailerProfile } = await supabase
      .from("retailer_profiles")
      .select("*")
      .eq("user_id", user.id)
      .single<RetailerProfile>();

    return {
      userId: user.id,
      profile,
      retailerProfile: retailerProfile ?? null,
      distributorProfile: null,
    };
  }

  const { data: distributorProfile } = await supabase
    .from("distributor_profiles")
    .select("*")
    .eq("user_id", user.id)
    .single<DistributorProfile>();

  return {
    userId: user.id,
    profile,
    retailerProfile: null,
    distributorProfile: distributorProfile ?? null,
  };
}

/**
 * Server-side route guard. Redirects unauthenticated users to /login and
 * redirects users with the wrong role to their own dashboard.
 */
export async function requireRole(
  expectedRole: UserRole
): Promise<AuthenticatedAccount> {
  const account = await getCurrentAccount();

  if (!account) {
    redirect("/login");
  }

  if (account.profile.role !== expectedRole) {
    redirect(getHomePathForRole(account.profile.role));
  }

  return account;
}
