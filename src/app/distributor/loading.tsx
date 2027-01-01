import { Loader2 } from "lucide-react";

export default function DistributorLoading() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-2.5 text-slate-500">
      <Loader2 className="h-6 w-6 animate-spin text-teal-700" />
      <p className="text-sm font-medium">Loading...</p>
    </div>
  );
}
