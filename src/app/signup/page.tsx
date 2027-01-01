import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { SignupForm } from "@/components/signup-form";
import { getCurrentAccount, getHomePathForRole } from "@/lib/auth";

export default async function SignupPage() {
  const account = await getCurrentAccount();
  if (account) {
    redirect(getHomePathForRole(account.profile.role));
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Email is required. Mobile number is optional."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-teal-700 hover:text-teal-800 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
