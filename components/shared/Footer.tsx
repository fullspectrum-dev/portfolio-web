import Link from "next/link";
import { labels } from "@/content/labels";
import { site } from "@/content/site";
import { telUrl, whatsappUrl } from "@/lib/contact";
import { FooterName } from "./FooterName";
import styles from "./Footer.module.css";

const pages = [
  { label: labels.menu.services, href: "/services" },
  { label: labels.menu.work, href: "/#projects" },
  { label: labels.menu.contact, href: "/#contact" },
];

const contacts = [
  { label: labels.menu.whatsapp, href: whatsappUrl() },
  { label: site.phoneLabel, href: telUrl() },
  ...(site.email ? [{ label: site.email, href: `mailto:${site.email}` }] : []),
  ...Object.entries(site.social).map(([label, href]) => ({ label, href })),
];

export function Footer() {
  return (
    <footer className={`on-night ${styles.footer}`}>
      <FooterName />
      <nav aria-label="Footer" className={`wrap ${styles.links}`}>
        <ul>
          {pages.map(({ label, href }) => (
            <li key={label}>
              <Link href={href}>{label}</Link>
            </li>
          ))}
        </ul>
        <ul>
          {contacts.map(({ label, href }) => (
            <li key={label}>
              <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}
