import { hero } from "@/content/site";
import { Accent } from "@/components/ui/Accent";
import { Button } from "@/components/ui/Button";
import { emailLink, whatsappLink } from "@/lib/links";
import { portraitCard as portrait } from "@/lib/portrait";
import styles from "./Hero.module.css";
import { LocalTime } from "./LocalTime";

const PHOTO_SIZES = "(min-width: 768px) and (orientation: landscape) 34vw, 60vw";

export function Hero() {
  return (
    <section data-theme="dark" className={styles.hero}>
      <div className={styles.copy}>
        <h1 className={`display-xl ${styles.title}`} data-reveal="liquid">
          {hero.lines.map((line) => (
            <span key={line} className={styles.line}>
              <Accent text={line} tone="orange" />{" "}
            </span>
          ))}
        </h1>
        <div className={styles.lead}>
          <p className="text-fg-secondary" data-reveal="blur">
            {hero.lead}
          </p>
        </div>
      </div>

      <div className={styles.photo} data-reveal="picture" data-card-photo="">
        <picture>
          <source type="image/avif" srcSet={portrait.avif} sizes={PHOTO_SIZES} />
          <source type="image/webp" srcSet={portrait.webp} sizes={PHOTO_SIZES} />
          <img
            src={portrait.src}
            width={portrait.width}
            height={portrait.height}
            alt={portrait.alt}
            fetchPriority="high"
          />
        </picture>
      </div>

      <LocalTime className={`label text-fg-muted ${styles.time}`} />

      <div className={styles.bottom}>
        <div className="label min-w-0">
          <p className="sr-only">
            {hero.rotatorLabel} {hero.rotator.join(", ")}
          </p>
          <p className={styles.rotator} aria-hidden="true">
            <span className="text-fg-muted">{hero.rotatorLabel}</span>
            <span data-rotator="">{hero.rotator[0]}</span>
          </p>
          <p className={styles.names} aria-hidden="true" data-marquee="">
            <span className={styles.track}>
              {hero.rotator.map((name) => (
                <span key={name}>{name}</span>
              ))}
            </span>
          </p>
        </div>
        <div className={styles.actions} data-reveal="group">
          <Button href={whatsappLink() ?? emailLink()}>{hero.primary}</Button>
          <Button href="#work" variant="outline">
            {hero.secondary}
          </Button>
        </div>
      </div>
    </section>
  );
}
