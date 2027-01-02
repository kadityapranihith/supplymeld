import { cache } from "react";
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

function unwrapOne<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

interface RawAccountRow extends Profile {
  retailer_profiles: RetailerProfile | RetailerProfile[] | null;
  distributor_profiles: DistributorProfile | DistributorProfile[] | null;
}

/**
 * Verifies the user's ES256 JWT locally using cached JWKS via getClaims()
 * (no Auth HTTP round-trip on warm workers). Wrapped in React cache() so it runs
 * at most once per request.
 */
export const getVerifiedUserId = cache(async (): Promise<string | null> => {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) return null;
  return data.claims.sub;
});

/**
 * Fetches the verified user's profile and role-specific profile in ONE joined query.
 * Wrapped in React cache() so layout.tsx and page.tsx share the same result within
 * a SINGLE request (zero stale data across requests or users).
 */
export const getCurrentAccount = cache(
  async (): Promise<AuthenticatedAccount | null> => {
    const userId = await getVerifiedUserId();
    if (!userId) return null;

    const supabase = await createClient();
    const { data, error: profileError } = await supabase
      .from("profiles")
      .select("*, retailer_profiles(*), distributor_profiles(*)")
      .eq("id", userId)
      .single();

    if (profileError || !data) return null;

    const row = data as unknown as RawAccountRow;
    const { retailer_profiles, distributor_profiles, ...profile } = row;

    return {
      userId,
      profile,
      retailerProfile:
        profile.role === "RETAILER" ? unwrapOne(retailer_profiles) : null,
      distributorProfile:
        profile.role === "DISTRIBUTOR"
          ? unwrapOne(distributor_profiles)
          : null,
    };
  }
);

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
