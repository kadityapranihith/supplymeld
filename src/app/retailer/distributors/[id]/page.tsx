import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getDistributorById } from "@/lib/queries/retailer";
import { formatPhoneDisplay } from "@/lib/phone";
import { PlaceOrderForm } from "@/components/place-order-form";
import { z } from "zod";

export default async function DistributorOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!z.string().uuid().safeParse(id).success) {
    await requireRole("RETAILER");
    notFound();
  }

  const [, distributor] = await Promise.all([
    requireRole("RETAILER"),
    getDistributorById(id),
  ]);
  if (!distributor) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <Link
        href="/retailer"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Distributors
      </Link>

      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            {distributor.businessName}
          </h1>
          {distributor.category && (
            <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
              {distributor.category}
            </span>
          )}
        </div>

        <p className="text-sm text-slate-500 mt-1">{distributor.ownerName}</p>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
          {distributor.area && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              {distributor.area}
            </span>
          )}
          {distributor.phone && (
            <a
              href={`tel:${distributor.phone}`}
              className="inline-flex items-center gap-1.5 text-teal-700 hover:underline font-medium"
            >
              <Phone className="h-3.5 w-3.5" />
              {formatPhoneDisplay(distributor.phone)}
            </a>
          )}
          <a
            href={`mailto:${distributor.email}`}
            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900"
          >
            <Mail className="h-3.5 w-3.5 text-slate-400" />
            {distributor.email}
          </a>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <PlaceOrderForm
          distributorId={distributor.userId}
          isAcceptingOrders={distributor.isAcceptingOrders}
        />
      </section>
    </div>
  );
}
