import { contact, footer } from "@/content/site";

export function emailLink(): string {
  return `mailto:${contact.email}`;
}

/** null when no number is set. Then hide WhatsApp: `whatsappLink() ?? emailLink()`. */
export function whatsappLink(): string | null {
  const number = contact.whatsapp.replace(/\D/g, "");
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(contact.whatsappText)}` : null;
}

/** The second contact button. Without a booking address it becomes an email button. */
export function bookingLink(): { href: string; label: string } {
  return contact.bookingUrl
    ? { href: contact.bookingUrl, label: footer.secondary }
    : { href: emailLink(), label: "Email me" };
}
