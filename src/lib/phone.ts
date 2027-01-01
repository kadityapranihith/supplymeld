const DEFAULT_COUNTRY_CODE =
  process.env.NEXT_PUBLIC_DEFAULT_COUNTRY_CODE?.trim() || "+91";

/**
 * Normalizes a local or international phone number into E.164 format (e.g. +919876543210).
 * Accepts inputs like "9876543210", "098765 43210", "919876543210", or "+91 98765 43210".
 */
export function normalizePhone(raw: string): string | null {
  const cleaned = raw.trim().replace(/[\s\-().]/g, "");
  if (!cleaned) return null;

  if (cleaned.startsWith("+")) {
    const digits = cleaned.slice(1);
    if (!/^\d{8,15}$/.test(digits)) return null;
    return `+${digits}`;
  }

  if (!/^\d+$/.test(cleaned)) return null;

  const countryDigits = DEFAULT_COUNTRY_CODE.replace(/\D/g, "");

  // Strip a single leading trunk zero on 11-digit local numbers (e.g., 09876543210)
  if (cleaned.length === 11 && cleaned.startsWith("0")) {
    const local = cleaned.slice(1);
    return `+${countryDigits}${local}`;
  }

  // Standard 10-digit local number
  if (cleaned.length === 10) {
    return `+${countryDigits}${cleaned}`;
  }

  // Already includes default country code without leading "+"
  if (
    countryDigits.length > 0 &&
    cleaned.startsWith(countryDigits) &&
    cleaned.length === countryDigits.length + 10
  ) {
    return `+${cleaned}`;
  }

  // Fallback valid international digit length
  if (cleaned.length >= 11 && cleaned.length <= 15) {
    return `+${cleaned}`;
  }

  return null;
}

/**
 * Formats an E.164 phone number for readable UI display (e.g. "+91 98765 43210").
 */
export function formatPhoneDisplay(phone: string): string {
  const normalized = phone.trim();
  if (normalized.startsWith("+91") && normalized.length === 13) {
    const local = normalized.slice(3);
    return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  }
  return normalized;
}
