const DEFAULT_SUPPORT_NAME = "K. Aditya Pranihith";
const DEFAULT_SUPPORT_PHONE = "+919381268292";
const DEFAULT_SUPPORT_EMAIL = "fmcgsaas@gmail.com";
const DEFAULT_SUPPORT_EMAIL_SECONDARY = "adityapranihith123@gmail.com";

export function getSupportContact() {
  const name =
    process.env.NEXT_PUBLIC_SUPPORT_NAME?.trim() || DEFAULT_SUPPORT_NAME;
  const rawPhone =
    process.env.NEXT_PUBLIC_SUPPORT_PHONE?.trim() || DEFAULT_SUPPORT_PHONE;
  const email =
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || DEFAULT_SUPPORT_EMAIL;
  const secondaryEmail =
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL_SECONDARY?.trim() ||
    DEFAULT_SUPPORT_EMAIL_SECONDARY;

  const digits = rawPhone.replace(/\D/g, "");
  const e164Phone = rawPhone.startsWith("+") ? rawPhone : `+${digits}`;

  const whatsappMessage = encodeURIComponent(
    "Hi Aditya, I need help / want to report a bug in SupplyMeld: "
  );
  const emailSubject = encodeURIComponent("SupplyMeld — Help / Bug Report");
  const emailBody = encodeURIComponent(
    "Hi Aditya,\n\nI faced an issue in SupplyMeld:\n\n"
  );

  const ccPart = secondaryEmail
    ? `&cc=${encodeURIComponent(secondaryEmail)}`
    : "";

  return {
    name,
    phone: e164Phone,
    phoneDigits: digits,
    email,
    secondaryEmail,
    telHref: `tel:${e164Phone}`,
    whatsappHref: `https://wa.me/${digits}?text=${whatsappMessage}`,
    mailtoHref: `mailto:${email}?subject=${emailSubject}&body=${emailBody}${ccPart}`,
    primaryMailHref: `mailto:${email}?subject=${emailSubject}`,
    secondaryMailHref: secondaryEmail
      ? `mailto:${secondaryEmail}?subject=${emailSubject}`
      : null,
  };
}
