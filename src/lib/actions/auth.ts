"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getHomePathForRole, isSupabaseConfigured } from "@/lib/auth";
import { loginSchema, signupSchema } from "@/lib/validation";
import type { UserRole } from "@/types/database";

export interface AuthActionState {
  error: string | null;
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

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase keys are not configured yet. Add them to .env.local and restart the server.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    const lower = error?.message?.toLowerCase() ?? "";
    const message = lower.includes("email not confirmed")
      ? "Email is not confirmed yet. Confirm it in Supabase Authentication → Users."
      : "Invalid email or password.";
    return { error: message };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single<{ role: UserRole }>();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return {
      error: "Account profile not found. Please contact support or sign up again.",
    };
  }

  redirect(getHomePathForRole(profile.role));
}

export async function signupAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      error:
        "Supabase keys are not configured yet. Add URL, anon key, and service role key to .env.local and restart.",
    };
  }

  const parsed = signupSchema.safeParse({
    role: String(formData.get("role") ?? ""),
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    password: String(formData.get("password") ?? ""),
    businessOrShopName: String(formData.get("businessOrShopName") ?? ""),
    area: String(formData.get("area") ?? ""),
    category: String(formData.get("category") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: extractFieldErrors(parsed.error.issues),
    };
  }

  const {
    role,
    name,
    email,
    phone,
    password,
    businessOrShopName,
    area,
    category,
  } = parsed.data;

  const admin = createAdminClient();

  // Check duplicate email early for a friendly error message
  const { data: existingEmail } = await admin
    .from("profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existingEmail) {
    return {
      error: "An account with this email already exists.",
      fieldErrors: { email: "Email is already registered" },
    };
  }

  // Create confirmed email+password user without touching Supabase Phone provider.
  // Optional phone number is stored solely in public.profiles.phone.
  const { data: created, error: createError } =
    await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, role },
    });

  if (createError || !created.user) {
    const lower = createError?.message?.toLowerCase() ?? "";
    if (lower.includes("email") && lower.includes("already")) {
      return {
        error: "An account with this email already exists.",
        fieldErrors: { email: "Email is already registered" },
      };
    }
    return {
      error: createError?.message || "Could not create account. Please try again.",
    };
  }

  const userId = created.user.id;

  const { error: profileError } = await admin.from("profiles").insert({
    id: userId,
    name,
    email,
    phone: phone ?? null,
    role,
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(userId);
    return { error: "Could not save profile details. Please try again." };
  }

  if (role === "RETAILER") {
    const { error: retailerError } = await admin
      .from("retailer_profiles")
      .insert({
        user_id: userId,
        shop_name: businessOrShopName,
        area: area ?? null,
      });

    if (retailerError) {
      await admin.auth.admin.deleteUser(userId);
      return { error: "Could not save shop details. Please try again." };
    }
  } else {
    const { error: distributorError } = await admin
      .from("distributor_profiles")
      .insert({
        user_id: userId,
        business_name: businessOrShopName,
        area: area ?? null,
        category: category ?? null,
        is_accepting_orders: true,
      });

    if (distributorError) {
      await admin.auth.admin.deleteUser(userId);
      return { error: "Could not save business details. Please try again." };
    }
  }

  // Sign in immediately so browser session cookie is set
  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    return {
      error:
        "Account created, but auto sign-in failed. Please go to Sign In and log in with your email and password.",
    };
  }

  redirect(getHomePathForRole(role));
}

export async function logoutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/login");
}
