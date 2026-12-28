import type { Metadata } from "next";
import { ServiceDraw } from "@/components/home/ServiceDraw";
import { ActionLink } from "@/components/shared/ActionLink";
import { Kolam } from "@/components/shared/Kolam";
import { contact, doors } from "@/content/home";
import { labels } from "@/content/labels";
import { messages } from "@/content/messages";
import { serviceGroups, servicesHeading, type ServiceGroup } from "@/content/services";
import { site } from "@/content/site";
import { telUrl, whatsappUrl } from "@/lib/contact";
import styles from "./services.module.css";

export const metadata: Metadata = {
  title: labels.menu.services,
  description: labels.services.description,
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <main id="main">
      <div className={`wrap ${styles.top}`}>
        <h1 className={`type-giant ${styles.title}`}>{servicesHeading}</h1>
        <nav aria-label="Services on this page">
          <ul className={styles.jump}>
            {serviceGroups.map((group) => (
              <li key={group.slug}>
                <a href={`#${group.slug}`} className="type-medium">
                  {group.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {serviceGroups.map((group, i) => (
        <Group key={group.slug} group={group} main={i === 0} />
      ))}

      <section className={`wrap ${styles.contact}`} aria-labelledby="ask">
        <h2 id="ask" className="type-large">
          {contact.heading}
        </h2>
        <div className={styles.actions}>
          <ActionLink href={whatsappUrl()}>{doors.local.button}</ActionLink>
          <a href={telUrl()} className="link inline-flex min-h-11 items-center">
            {site.phoneLabel}
          </a>
        </div>
      </section>
    </main>
  );
}

function Group({ group, main }: { group: ServiceGroup; main: boolean }) {
  return (
    <section
      id={group.slug}
      aria-labelledby={`${group.slug}-name`}
      className={`wrap ${styles.group} ${main ? styles.main : ""}`}
    >
      <div className={styles.head}>
        <h2 id={`${group.slug}-name`} className={styles.name}>
          {group.name}
        </h2>
        {group.note && <p className={styles.note}>{group.note}</p>}
      </div>

      <ServiceDraw className={styles.kolam}>
        <Kolam text={group.name} rings={3} strokeWidth={11} />
      </ServiceDraw>

      <dl className={styles.services}>
        {group.services.map((service) => (
          <div key={service.name}>
            <dt className="type-medium">{service.name}</dt>
            <dd className="quiet">{service.text}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.facts}>
        <div>
          <h3>{labels.services.whoFor}</h3>
          <p className="mt-4 max-w-[38ch]">{group.whoFor}</p>
        </div>
        <div>
          <h3>{labels.services.whatYouGet}</h3>
          <ul className={styles.gets}>
            {group.whatYouGet.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <p className={styles.price}>
          {labels.services.price} <strong>{group.price}</strong>
        </p>
        <ActionLink
          quiet={!main}
          href={whatsappUrl(messages.service(group.name))}
          className={styles.ask}
        >
          {labels.services.ask(group.name)}
        </ActionLink>
      </div>
    </section>
  );
}
