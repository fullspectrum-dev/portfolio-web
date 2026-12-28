import Link from "next/link";
import { labels } from "@/content/labels";
import { site } from "@/content/site";
import { whatsappUrl } from "@/lib/contact";
import styles from "./Header.module.css";
import { LogoDraw } from "./LogoDraw";

export function Header() {
  return (
    <header className={`wrap ${styles.header}`}>
      <Link href="/" aria-label={`${site.name}, home`} className={styles.home}>
        <LogoDraw className={styles.logo} />
      </Link>
      <nav aria-label="Main" className={styles.nav}>
        <Link href="/services">{labels.menu.services}</Link>
        <Link href="/#projects">{labels.menu.work}</Link>
        <Link href="/#contact" className={styles.contact}>
          {labels.menu.contact}
        </Link>
        <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className={styles.whatsapp}>
          {labels.menu.whatsapp}
        </a>
      </nav>
    </header>
  );
}
