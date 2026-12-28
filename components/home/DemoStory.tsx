import { demo } from "@/content/home";
import { demoStory } from "@/content/demo";
import styles from "./LiveDemo.module.css";

/** Every step is always in the HTML. CSS hides the ones the visitor has not reached. */
export function DemoStory({ step }: { step: number }) {
  return (
    <ol className={styles.story}>
      {demoStory.steps.map((item, i) => (
        <li key={demo.dots[i]} className={styles.event} data-reached={i <= step} data-now={i === step}>
          <h3 className={styles.who}>
            {demo.dots[i]} <span className="quiet">{item.action}</span>
          </h3>
          {item.order ? (
            <dl className={styles.order}>
              {item.order.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className={i === 0 ? styles.asked : styles.sent}>{item.message}</p>
          )}
        </li>
      ))}
    </ol>
  );
}
