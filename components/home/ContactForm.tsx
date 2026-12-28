"use client";

import { useRef, useState } from "react";
import { contact } from "@/content/home";
import { site } from "@/content/site";
import { type Enquiry, sendEnquiry } from "@/lib/contact";
import { ContactChoices } from "./ContactChoices";
import styles from "./Contact.module.css";
import { ContactQuestion } from "./ContactQuestion";

type Needed = keyof typeof contact.errors;

const needed: Needed[] = ["name", "business", "needs", "when"];

function readAnswers(form: HTMLFormElement): Enquiry {
  const data = new FormData(form);
  const read = (name: string) => String(data.get(name) ?? "").trim();
  return {
    name: read("name"),
    business: read("business"),
    needs: data.getAll("needs").map(String),
    when: read("when"),
    // wa.me reads "text", so the form still opens WhatsApp if it is sent before React is ready.
    details: read("text"),
  };
}

const emptyFields = (answers: Enquiry) => needed.filter((field) => answers[field].length === 0);

export function ContactForm({ id }: { id: string }) {
  const form = useRef<HTMLFormElement>(null);
  const [empty, setEmpty] = useState<Needed[]>(needed);
  const [errors, setErrors] = useState<Needed[]>([]);

  function update() {
    const nowEmpty = emptyFields(readAnswers(form.current!));
    setEmpty(nowEmpty);
    setErrors((old) => old.filter((field) => nowEmpty.includes(field)));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const answers = readAnswers(event.currentTarget);
    const missing = emptyFields(answers);
    setEmpty(missing);
    setErrors(missing);
    if (missing.length === 0) return sendEnquiry(answers);
    event.currentTarget.querySelector<HTMLElement>(`[name="${missing[0]}"]`)?.focus();
  }

  const question = (field: Needed) => ({
    field,
    error: errors.includes(field) ? contact.errors[field] : undefined,
    // The line goes on only when every question before this one has an answer.
    joined: needed.slice(0, needed.indexOf(field) + 1).every((f) => !empty.includes(f)),
  });
  const describedBy = (field: Needed, hint?: boolean) =>
    [hint && `contact-${field}-hint`, errors.includes(field) && `contact-${field}-error`].filter(Boolean).join(" ") ||
    undefined;

  return (
    <form
      ref={form}
      id={id}
      noValidate
      action={`https://wa.me/${site.whatsapp}`}
      target="_blank"
      onChange={update}
      onSubmit={submit}
      className={styles.form}
    >
      <ContactQuestion {...question("name")}>
        <label htmlFor="contact-name" className={styles.label}>
          {contact.name}
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={80}
          required
          className={styles.input}
          aria-invalid={errors.includes("name")}
          aria-describedby={describedBy("name")}
        />
      </ContactQuestion>

      <ContactQuestion {...question("business")}>
        <label htmlFor="contact-business" className={styles.label}>
          {contact.business}
        </label>
        <p id="contact-business-hint" className={`quiet ${styles.hint}`}>
          {contact.businessHint}
        </p>
        <input
          id="contact-business"
          name="business"
          type="text"
          autoComplete="organization"
          maxLength={120}
          required
          className={styles.input}
          aria-invalid={errors.includes("business")}
          aria-describedby={describedBy("business", true)}
        />
      </ContactQuestion>

      <ContactQuestion {...question("needs")}>
        <ContactChoices
          type="checkbox"
          name="needs"
          legend={contact.needs}
          hint={contact.needsHint}
          options={contact.needsList}
          describedBy={describedBy("needs", true)}
        />
      </ContactQuestion>

      <ContactQuestion {...question("when")}>
        <ContactChoices
          type="radio"
          name="when"
          legend={contact.when}
          options={contact.whenList}
          describedBy={describedBy("when")}
        />
      </ContactQuestion>

      <ContactQuestion field="details" joined={empty.length === 0}>
        <label htmlFor="contact-details" className={styles.label}>
          {contact.details}
        </label>
        <p id="contact-details-hint" className={`quiet ${styles.hint}`}>
          {contact.detailsHint}
        </p>
        <textarea
          id="contact-details"
          name="text"
          rows={3}
          maxLength={1000}
          className={styles.input}
          aria-describedby="contact-details-hint"
        />
      </ContactQuestion>

      <div className={styles.send}>
        <button type="submit" className={`btn ${styles.button}`}>
          {contact.button}
        </button>
        <p className="quiet">{contact.note}</p>
      </div>
    </form>
  );
}
