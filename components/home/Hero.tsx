import { Kolam } from "@/components/shared/Kolam";
import { hero } from "@/content/home";
import { site } from "@/content/site";
import styles from "./Hero.module.css";
import { DRAW_SECONDS, STROKE } from "./heroDrawing";
import { KolamMaker } from "./KolamMaker";

/**
 * These three parts are sized in Hero.module.css so each line fills the width.
 * If hero.headline changes, it still shows in full, in one plain size.
 */
const parts = ["I add AI", "to your business,", "so you save time."];

function Headline() {
  if (parts.join(" ") !== hero.headline) {
    return <h1 className="type-giant">{hero.headline}</h1>;
  }
  const [start, middle, end] = parts;
  return (
    <h1 className={styles.headline}>
      <span className={styles.top}>
        <span className={styles.start}>{start}</span> <span className={styles.middle}>{middle}</span>
      </span>{" "}
      <span className={styles.end}>{end}</span>
    </h1>
  );
}

export function Hero() {
  return (
    <section id="hero" data-section="hero" className={`wrap ${styles.hero}`}>
      <Headline />
      <KolamMaker
        firstDrawing={<Kolam text={site.name} draw="load" duration={DRAW_SECONDS} strokeWidth={STROKE} />}
      />
    </section>
  );
}
