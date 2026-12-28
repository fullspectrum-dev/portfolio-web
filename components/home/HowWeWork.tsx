import { steps } from "@/content/home";
import styles from "./HowWeWork.module.css";
import { StepDraw } from "./StepDraw";
import { StepLine } from "./StepLine";

export function HowWeWork() {
  return (
    <section
      id="steps"
      data-section="steps"
      aria-labelledby="steps-heading"
      className={`on-rice section ${styles.section}`}
    >
      <div className="wrap">
        <h2 id="steps-heading" className="type-large">
          {steps.heading}
        </h2>
        <StepDraw className={styles.steps}>
          <StepLine loop={46} gap={330} swing={92} tail={420} className={styles.across} />
          <StepLine loop={27} gap={176} swing={46} tail={300} vertical className={styles.down} />
          <ol className={styles.list}>
            {steps.items.map(({ title, text }) => (
              <li key={title}>
                <h3 className="type-medium">{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </StepDraw>
      </div>
    </section>
  );
}
