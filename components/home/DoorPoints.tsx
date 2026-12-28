import { ActionLink } from "@/components/shared/ActionLink";
import { type Audience, doors } from "@/content/home";
import { bookingUrl, whatsappUrl } from "@/lib/contact";
import styles from "./Doors.module.css";

/** The line leaves the door, passes a dot for each point and ends at the button. */
export function DoorPoints({ audience }: { audience: Audience }) {
  const { door, points, button, action } = doors[audience];
  return (
    <div className={styles.answer} data-audience={audience}>
      <span className={styles.thread} aria-hidden />
      <h3 className={styles.answerName}>{door}</h3>
      <ul className={styles.points}>
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <ActionLink href={action === "call" ? bookingUrl() : whatsappUrl()} className={styles.action}>
        {button}
      </ActionLink>
    </div>
  );
}
