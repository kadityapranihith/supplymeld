import { Mail, MessageCircle, Phone, LifeBuoy } from "lucide-react";
import { getSupportContact } from "@/lib/support";
import { formatPhoneDisplay } from "@/lib/phone";

export function SupportContact({ compact = false }: { compact?: boolean }) {
  const support = getSupportContact();

  if (compact) {
    return (
      <div className="space-y-2.5 text-center">
        <p className="text-xs text-slate-500">
          Need help or found a bug? Contact{" "}
          <span className="font-semibold text-slate-700">{support.name}</span>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <a
            href={support.telHref}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Phone className="h-3.5 w-3.5 text-teal-700" />
            Call
          </a>
          <a
            href={support.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <a
            href={support.mailtoHref}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Mail className="h-3.5 w-3.5 text-slate-500" />
            Email
          </a>
        </div>
      </div>
    );
  }

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
          <LifeBuoy className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Need Help or Found a Bug?
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Reach out to <span className="font-semibold text-slate-700">{support.name}</span>{" "}
            — taps open your phone dialer, WhatsApp, or email app.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <a
          href={support.telHref}
          className="inline-flex flex-col sm:flex-row items-center justify-center gap-1.5 min-h-11 py-2.5 px-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <Phone className="h-4 w-4" />
          <span>Call</span>
        </a>

        <a
          href={support.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-col sm:flex-row items-center justify-center gap-1.5 min-h-11 py-2.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <MessageCircle className="h-4 w-4" />
          <span>WhatsApp</span>
        </a>

        <a
          href={support.mailtoHref}
          className="inline-flex flex-col sm:flex-row items-center justify-center gap-1.5 min-h-11 py-2.5 px-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors"
        >
          <Mail className="h-4 w-4 text-slate-600" />
          <span>Email</span>
        </a>
      </div>

      <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs text-slate-600">
        <a
          href={support.telHref}
          className="flex items-center gap-2 hover:text-teal-700 transition-colors"
        >
          <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>{formatPhoneDisplay(support.phone)}</span>
        </a>
        <a
          href={support.primaryMailHref}
          className="flex items-center gap-2 hover:text-teal-700 transition-colors break-all"
        >
          <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>{support.email}</span>
        </a>
        {support.secondaryEmail && support.secondaryMailHref && (
          <a
            href={support.secondaryMailHref}
            className="flex items-center gap-2 hover:text-teal-700 transition-colors break-all"
          >
            <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>{support.secondaryEmail}</span>
          </a>
        )}
      </div>
    </section>
  );
}
