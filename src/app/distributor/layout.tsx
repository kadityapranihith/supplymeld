import { requireRole } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";

export default async function DistributorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const account = await requireRole("DISTRIBUTOR");
  const businessLabel =
    account.distributorProfile?.business_name ?? account.profile.name;

  return (
    <AppShell role="DISTRIBUTOR" businessLabel={businessLabel}>
      {children}
    </AppShell>
  );
}
