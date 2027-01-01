import { LogOut } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { RetailerProfileForm } from "@/components/retailer-profile-form";
import { SupportContact } from "@/components/support-contact";

export default async function RetailerProfilePage() {
  const account = await requireRole("RETAILER");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Shop Profile
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Update your shop details shown to distributors.
        </p>
      </div>

      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <RetailerProfileForm
          key={`${account.profile.name}|${account.profile.phone ?? ""}|${account.retailerProfile?.shop_name ?? ""}|${account.retailerProfile?.area ?? ""}|${account.retailerProfile?.address ?? ""}`}
          email={account.profile.email}
          name={account.profile.name}
          phone={account.profile.phone}
          shopName={account.retailerProfile?.shop_name ?? ""}
          area={account.retailerProfile?.area ?? null}
          address={account.retailerProfile?.address ?? null}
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
