import { process } from "@/content/site";
import { emailLink, whatsappLink } from "@/lib/links";
import { Accent } from "@/components/ui/Accent";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Steps } from "./Steps";
import styles from "./Process.module.css";

export function Process() {
  const { proof } = process;

  return (
    <section id="process" data-theme="accent" className="section-y" aria-labelledby="process-title">
      <div className="page-x grid-main">
        <SectionLabel no="02" className="col-label" data-reveal="blur">
          {process.label}
        </SectionLabel>
        <h2 id="process-title" className="h1 col-content text-balance" data-reveal="blur">
          <Accent text={process.statement} />
        </h2>
      </div>

      <Steps />

      <div className={`page-x grid-main ${styles.proof}`}>
        <h3 className={`h2 text-balance ${styles.proofTitle}`} data-reveal="liquid">
          <Accent text={proof.title} />
        </h3>
        <dl className={styles.proofItems}>
          {proof.items.map((item) => (
            <div key={item.label} className={styles.proofItem}>
              <dt className="label" data-reveal="blur">
                {item.label}
              </dt>
              <dd className="flex items-baseline gap-2">
                <span className={`number ${styles.proofNumber}`} data-reveal="number" data-value={item.value}>
                  {item.value}
                </span>
                <span className="h3" data-reveal="blur">
                  {item.unit}
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <Button href={whatsappLink() ?? emailLink()} variant="inverse" className={styles.cta}>
          <span className="h3">{proof.cta}</span>
        </Button>
      </div>
    </section>
  );
}
