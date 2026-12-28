import { demo } from "@/content/home";
import { DemoStage } from "./DemoStage";
import styles from "./LiveDemo.module.css";

export function LiveDemo() {
  return (
    <section id="demo" data-section="demo" aria-labelledby="demo-heading" className="on-night section">
      <div className="wrap">
        <div className={styles.top}>
          <h2 id="demo-heading" className="type-large">
            {demo.heading}
          </h2>
          <p className={styles.note}>{demo.note}</p>
        </div>
        <DemoStage />
      </div>
    </section>
  );
}
