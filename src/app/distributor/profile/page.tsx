import { LogOut } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { DistributorProfileForm } from "@/components/distributor-profile-form";
import { SupportContact } from "@/components/support-contact";

export default async function DistributorProfilePage() {
  const account = await requireRole("DISTRIBUTOR");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Business Profile
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your business details shown to local retailers.
        </p>
      </div>

      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <DistributorProfileForm
          key={`${account.profile.name}|${account.profile.phone ?? ""}|${account.distributorProfile?.business_name ?? ""}|${account.distributorProfile?.category ?? ""}|${account.distributorProfile?.area ?? ""}|${account.distributorProfile?.is_accepting_orders ?? true}`}
          email={account.profile.email}
          name={account.profile.name}
          phone={account.profile.phone}
          businessName={account.distributorProfile?.business_name ?? ""}
          category={account.distributorProfile?.category ?? null}
          area={account.distributorProfile?.area ?? null}
          isAcceptingOrders={
            account.distributorProfile?.is_accepting_orders ?? true
          }
        />
      </section>

      <SupportContact />

      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">Sign Out</p>
          <p className="text-xs text-slate-500">
            Log out of your SupplyMeld account on this device.
          </p>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </form>
      </section>
    </div>
  );
}
