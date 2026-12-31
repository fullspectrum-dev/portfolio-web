import { contact, footer, site } from "@/content/site";
import { Accent } from "@/components/ui/Accent";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { bookingLink, emailLink, whatsappLink } from "@/lib/links";
import { zoneOffset } from "../Hero/time";
import { CopyEmail } from "./CopyEmail";
import styles from "./Footer.module.css";
import { Year } from "./Year";

const profiles = [
  { label: "LinkedIn", href: contact.linkedin },
  { label: "GitHub", href: contact.github },
  { label: "LeetCode", href: contact.leetcode },
  { label: "GeeksforGeeks", href: contact.geeksforgeeks },
];

/**
 * For the reveal: [data-footer-content] moves inside the clipped footer,
 * and [data-footer-shade] is the dark layer above it, clear at rest.
 */
export function Footer() {
  const whatsapp = whatsappLink();
  const booking = bookingLink();

  return (
    <footer id="contact" data-theme="dark" className="relative overflow-clip">
      <div className="page-x flex flex-col gap-16 pt-24 pb-10 md:min-h-svh md:justify-between" data-footer-content="">
        <div className="flex flex-wrap justify-between gap-x-5 gap-y-2">
          <SectionLabel no="05" data-reveal="blur">
            {footer.label}
          </SectionLabel>
          <p className="label text-fg-muted" data-reveal="blur">
            [Status: {site.status}] — {site.country} · {zoneOffset}
          </p>
        </div>

        <h2 className={`display-xl ${styles.headline}`} data-reveal="liquid">
          {footer.headline.map((line) => (
            <span key={line} className="block">
              <Accent text={line} tone="orange" />{" "}
            </span>
          ))}
        </h2>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-10 border-t border-line pt-10">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-5">
              <a href={emailLink()} className={`h2 ${styles.email}`} data-cube="link" data-reveal="blur">
                {contact.email}
              </a>
              <CopyEmail />
            </div>
            <div className="flex flex-wrap gap-5" data-reveal="group">
              {whatsapp && <Button href={whatsapp}>{footer.primary}</Button>}
              <Button href={booking.href} variant={whatsapp ? "outline" : "primary"}>
                {booking.label}
              </Button>
            </div>
          </div>

          <div className="label mt-16 flex flex-wrap justify-between gap-x-8 gap-y-8 md:mt-20">
            <ul className="flex flex-wrap gap-x-8 gap-y-8">
              {profiles.map((profile) => (
                <li key={profile.label}>
                  <a
                    href={profile.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tap block"
                    data-cube="link"
                  >
                    {profile.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-fg-muted">
              © <Year built={new Date().getFullYear()} /> {site.person} — {footer.credit}
            </p>
          </div>
        </div>
      </div>
      <div
        className="pointer-events-none absolute inset-0 bg-ink opacity-0"
        data-footer-shade=""
        aria-hidden="true"
      />
    </footer>
  );
}
