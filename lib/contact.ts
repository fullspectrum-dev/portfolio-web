/**
 * Everything that sends a visitor's words to Sanjay lives here.
 * Today it opens WhatsApp. To use a real backend or an AI agent later,
 * change sendEnquiry() and nothing else.
 */
import { messages } from "@/content/messages";
import { site } from "@/content/site";

export type Enquiry = {
  name: string;
  business: string;
  needs: string[];
  when: string;
  /** Can be empty. */
  details: string;
};

export const whatsappUrl = (message: string = messages.hello) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;

/** "Book a call": the booking page if there is one, WhatsApp if not. */
export const bookingUrl = () => site.bookingUrl || whatsappUrl(messages.call);

export const kolamUrl = (businessName: string) => whatsappUrl(messages.kolam(businessName));

export const telUrl = () => `tel:+${site.whatsapp}`;

export function enquiryText({ name, business, needs, when, details }: Enquiry) {
  return [
    `Hi Sanjay, my name is ${name}.`,
    `My business: ${business}`,
    ["I need:", ...needs.map((need) => `- ${need}`)].join("\n"),
    `When to start: ${when}`,
    details && `More: ${details}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function sendEnquiry(enquiry: Enquiry) {
  window.open(whatsappUrl(enquiryText(enquiry)), "_blank", "noopener,noreferrer");
}
