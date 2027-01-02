import { requireRole } from "@/lib/auth";
import { getRetailers } from "@/lib/queries/distributor";
import { RetailerList } from "@/components/retailer-list";

export default async function DistributorRetailersPage() {
  const [, retailers] = await Promise.all([
    requireRole("DISTRIBUTOR"),
    getRetailers(),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Retailers
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          All registered local retailers available on SupplyMeld.
        </p>
      </div>

      <RetailerList retailers={retailers} />
    </div>
  );
}
