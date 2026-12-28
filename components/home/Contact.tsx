import { contact, doors } from "@/content/home";
import { site } from "@/content/site";
import { telUrl, whatsappUrl } from "@/lib/contact";
import { ActionLink } from "@/components/shared/ActionLink";
import { ContactForm } from "./ContactForm";
import styles from "./Contact.module.css";

const formId = "contact-form";

export function Contact() {
  return (
    <section id="contact" data-section="contact" aria-labelledby="contact-heading" className="section">
      <div className="wrap">
        <h2 id="contact-heading" className="type-giant">
          {contact.heading}
        </h2>
        <noscript>
          {/* The form needs JavaScript to build the message. */}
          <style>{`#${formId}{display:none}`}</style>
          <ActionLink href={whatsappUrl()} className="mt-12">
            {contact.button}
          </ActionLink>
        </noscript>
        <div className={styles.grid}>
          <ContactForm id={formId} />
          <address className={styles.direct}>
            <a href={telUrl()} className={styles.phone}>
              {site.phoneLabel}
            </a>
            {site.email && (
              <a href={`mailto:${site.email}`} className={styles.phone}>
                {site.email}
              </a>
            )}
            {site.bookingUrl && (
              <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer" className={styles.phone}>
                {doors.startup.button}
              </a>
            )}
          </address>
        </div>
      </div>
    </section>
  );
}
