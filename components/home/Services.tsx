import Link from "next/link";
import { Kolam } from "@/components/shared/Kolam";
import { labels } from "@/content/labels";
import { serviceGroups, servicesHeading, type ServiceGroup } from "@/content/services";
import { ServiceDraw } from "./ServiceDraw";
import styles from "./Services.module.css";

export function Services() {
  return (
    <section id="services" data-section="services" className="section on-marigold">
      <div className="wrap">
        <h2 className="type-large max-w-[9em]">{servicesHeading}</h2>
        <div className={styles.list}>
          {serviceGroups.map((group, i) => (
            <Group key={group.slug} group={group} main={i === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Group({ group, main }: { group: ServiceGroup; main: boolean }) {
  return (
    <details className={`${styles.group} ${main ? styles.main : ""}`} open={main}>
      <summary className={styles.head}>
        <h3 className={styles.name}>{group.name}</h3>
        <span className={styles.side}>
          {group.note && <span className={styles.note}>{group.note}</span>}
          <span className={styles.toggle} aria-hidden>
            <span className={styles.whenClosed}>{labels.services.open}</span>
            <span className={styles.whenOpen}>{labels.services.close}</span>
            <svg viewBox="0 0 64 64" className={styles.ring}>
              <circle cx="32" cy="32" r="7" className="kolam-dot" />
              <circle cx="32" cy="32" r="27" pathLength={1} className={styles.ringLine} />
            </svg>
          </span>
        </span>
      </summary>
      <div className={styles.body}>
        <div className={styles.words}>
          <dl className={styles.services}>
            {group.services.map((service) => (
              <div key={service.name}>
                <dt className="type-medium">{service.name}</dt>
                <dd>{service.text}</dd>
              </div>
            ))}
          </dl>
          <Link href={`/services#${group.slug}`} className={`link ${styles.more}`}>
            {labels.services.more(group.name)}
          </Link>
        </div>
        <ServiceDraw className={styles.kolam}>
          <Kolam text={group.name} rings={3} strokeWidth={main ? 11 : 13} />
        </ServiceDraw>
      </div>
    </details>
  );
}
