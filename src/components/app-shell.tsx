"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  Store,
  User,
} from "lucide-react";
import type { UserRole } from "@/types/database";

interface NavItem {
  href: string;
  label: string;
  icon: "distributors" | "orders" | "profile";
  exact?: boolean;
}

const RETAILER_NAV: NavItem[] = [
  { href: "/retailer", label: "Distributors", icon: "distributors", exact: true },
  { href: "/retailer/orders", label: "Orders", icon: "orders" },
  { href: "/retailer/profile", label: "Profile", icon: "profile" },
];

const DISTRIBUTOR_NAV: NavItem[] = [
  { href: "/distributor", label: "Orders", icon: "orders", exact: true },
  { href: "/distributor/retailers", label: "Retailers", icon: "distributors" },
  { href: "/distributor/profile", label: "Business", icon: "profile" },
];

function NavIcon({
  icon,
  className,
}: {
  icon: NavItem["icon"];
  className: string;
}) {
  if (icon === "distributors") return <Store className={className} />;
  if (icon === "orders") return <ClipboardList className={className} />;
  return <User className={className} />;
}

interface AppShellProps {
  role: UserRole;
  businessLabel: string;
  children: React.ReactNode;
}

export function AppShell({ role, businessLabel, children }: AppShellProps) {
  const pathname = usePathname();
  const navItems = role === "RETAILER" ? RETAILER_NAV : DISTRIBUTOR_NAV;

  function isActive(item: NavItem) {
    if (item.exact) {
      if (role === "RETAILER" && pathname.startsWith("/retailer/distributors")) {
        return true;
      }
      if (role === "DISTRIBUTOR" && pathname.startsWith("/distributor/orders")) {
        return true;
      }
      return pathname === item.href;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <Link
            href={role === "RETAILER" ? "/retailer" : "/distributor"}
            className="flex items-center gap-2.5 min-w-0"
          >
            <Image
              src="/supplymeld-mark.png"
              alt="SupplyMeld"
              width={32}
              height={32}
              priority
              className="h-8 w-8 shrink-0 object-contain"
            />
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-slate-900 truncate leading-tight">
                {businessLabel}
              </p>
              <p className="text-[11px] font-medium text-teal-700 leading-tight">
                {role === "RETAILER" ? "Retailer" : "Distributor"}
              </p>
            </div>
          </Link>

          <nav className="hidden sm:flex items-center gap-1">
            {navItems.map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-teal-50 text-teal-800"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <NavIcon icon={item.icon} className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-5 pb-24 sm:pb-10">
        {children}
      </main>

      <nav
        aria-label="Primary navigation"
        className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
      >
        <div
          className={`grid ${
            navItems.length === 3 ? "grid-cols-3" : "grid-cols-2"
          } h-16`}
        >
          {navItems.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                  active ? "text-teal-700" : "text-slate-500"
                }`}
              >
                <span
                  className={`flex items-center justify-center w-10 h-7 rounded-full transition-colors ${
                    active ? "bg-teal-50" : ""
                  }`}
                >
                  <NavIcon icon={item.icon} className="h-5 w-5" />
                </span>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
