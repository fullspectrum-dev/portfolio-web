import { standards } from "@/content/site";
import { Accent } from "@/components/ui/Accent";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { CardLine } from "./CardLine";
import styles from "./Standards.module.css";

const REVIEWS_NEEDED = 3;

export function Standards() {
  const { cards, reviews } = standards;
  const showReviews = reviews.length >= REVIEWS_NEEDED;

  return (
    <section id="standards" data-theme="default" className="section-y" aria-labelledby="standards-title">
      <div className="page-x">
        <SectionLabel no="04" data-reveal="blur">
          {standards.label}
        </SectionLabel>
        <div className="grid-main mt-6 items-end">
          <h2 id="standards-title" className="display-l col-span-4 md:col-span-3" data-reveal="liquid">
            <Accent text={showReviews ? "Kind *Words*" : standards.title} />
          </h2>
          <p className="small col-span-4 text-fg-secondary md:col-span-1 md:text-right" data-reveal="blur">
            {standards.side}
          </p>
        </div>

        <div className="grid-main mt-20 gap-y-8 md:mt-32">
          <div className="col-label">
            <div className={styles.mark} aria-hidden="true" />
          </div>
          <div className="col-content">
            <p className="h1 text-balance" data-reveal="blur">
              <Accent text={standards.featured} tone="orange" />
            </p>
            <p className="small mt-8 text-fg-secondary" data-reveal="blur">
              {standards.featuredBy}
            </p>
          </div>
        </div>
      </div>

      <CardLine labelledBy="standards-title">
        {showReviews
          ? reviews.map((review) => (
              <li key={review.quote} className={styles.card}>
                <blockquote className="body-l">“{review.quote}”</blockquote>
                <p className="small text-fg-secondary">
                  {review.link ? (
                    <a href={review.link} target="_blank" rel="noopener noreferrer" className="tap underline" data-cube="link">
                      {review.person}
                    </a>
                  ) : (
                    review.person
                  )}
                  , {review.project}, {review.year}
                </p>
              </li>
            ))
          : cards.map((card) => (
              <li key={card.title} className={styles.card}>
                {/* A diagram of the text below, so it needs no alt text. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={card.image} alt="" width={440} height={250} className={`${styles.picture} ${styles.onLight}`} draggable={false} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={card.image.replace(".svg", "-dark.svg")} alt="" width={440} height={250} className={`${styles.picture} ${styles.onDark}`} draggable={false} />
                <h3 className="h3">{card.title}</h3>
                <p className="body-l mt-6">{card.text}</p>
                <p className="small mt-auto pt-6 text-fg-secondary">{card.from}</p>
              </li>
            ))}
      </CardLine>
    </section>
  );
}
