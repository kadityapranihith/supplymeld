import { requireRole } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";

export default async function RetailerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const account = await requireRole("RETAILER");
  const businessLabel =
    account.retailerProfile?.shop_name ?? account.profile.name;

  return (
    <AppShell role="RETAILER" businessLabel={businessLabel}>
      {children}
    </AppShell>
  );
}
