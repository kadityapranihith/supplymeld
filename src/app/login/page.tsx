import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/login-form";
import { getCurrentAccount, getHomePathForRole } from "@/lib/auth";

export default async function LoginPage() {
  const account = await getCurrentAccount();
  if (account) {
    redirect(getHomePathForRole(account.profile.role));
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in using your email address and password."
      footer={
        <>
          New to SupplyMeld?{" "}
          <Link
            href="/signup"
            className="font-semibold text-teal-700 hover:text-teal-800 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
