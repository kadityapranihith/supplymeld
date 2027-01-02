import { requireRole } from "@/lib/auth";
import { getDistributors } from "@/lib/queries/retailer";
import { DistributorList } from "@/components/distributor-list";

export default async function RetailerHomePage() {
  const [, distributors] = await Promise.all([
    requireRole("RETAILER"),
    getDistributors(),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Distributors
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Tap a distributor to send your order.
        </p>
      </div>

      <DistributorList distributors={distributors} />
    </div>
  );
}
