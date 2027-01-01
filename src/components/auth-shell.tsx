import Image from "next/image";
import Link from "next/link";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 py-8 bg-slate-50">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 mb-6 group"
        >
          <Image
            src="/supplymeld-mark.png"
            alt="SupplyMeld"
            width={40}
            height={40}
            priority
            className="h-10 w-10 object-contain group-hover:scale-105 transition-transform"
          />
          <div>
            <p className="text-lg font-bold tracking-tight leading-none">
              <span className="text-teal-700">Supply</span>
              <span className="text-slate-600">Meld</span>
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Local Orders Made Simple
            </p>
          </div>
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
          <div className="mb-6">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
          </div>

          {children}
        </div>

        {footer && (
          <div className="mt-5 text-center text-sm text-slate-600">{footer}</div>
        )}
      </div>
    </div>
  );
}
