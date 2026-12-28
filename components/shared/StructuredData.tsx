import { serviceGroups, servicesHeading } from "@/content/services";
import { site } from "@/content/site";
import { telUrl } from "@/lib/contact";

const businessId = `${site.url}/#business`;
const profiles = Object.values(site.social);

const offer = (service: { name: string; text: string }) => ({
  "@type": "Offer",
  itemOffered: {
    "@type": "Service",
    name: service.name,
    description: service.text,
    areaServed: { "@type": "Country", name: "India" },
    provider: { "@id": businessId },
  },
});

const data = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": businessId,
  name: site.name,
  description: site.description,
  url: site.url,
  logo: `${site.url}/brand/app-icon-1024.png`,
  image: `${site.url}/brand/app-icon-1024.png`,
  telephone: telUrl().replace("tel:", ""),
  areaServed: { "@type": "Country", name: "India" },
  ...(site.email && { email: site.email }),
  ...(profiles.length > 0 && { sameAs: profiles }),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: servicesHeading,
    itemListElement: serviceGroups.map((group) => ({
      "@type": "OfferCatalog",
      name: group.name,
      description: group.whoFor,
      itemListElement: group.services.map(offer),
    })),
  },
};

/** Facts about the business for search engines and AI agents. Prices, address and reviews are left out on purpose. */
export function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
