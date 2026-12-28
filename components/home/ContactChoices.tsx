import styles from "./Contact.module.css";

type Props = {
  type: "radio" | "checkbox";
  name: string;
  legend: string;
  hint?: string;
  options: string[];
  describedBy?: string;
};

export function ContactChoices({ type, name, legend, hint, options, describedBy }: Props) {
  return (
    <fieldset aria-describedby={describedBy}>
      <legend className={styles.label}>{legend}</legend>
      {hint && (
        <p id={`contact-${name}-hint`} className={`quiet ${styles.hint}`}>
          {hint}
        </p>
      )}
      <div className={styles.choices}>
        {options.map((option) => (
          <label key={option} className={styles.choice}>
            <input type={type} name={name} value={option} className={styles.pick} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
