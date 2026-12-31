import { about, experience } from "@/content/site";
import { Accent } from "@/components/ui/Accent";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Laurel } from "./Laurel";

export function About() {
  return (
    <section id="about" data-theme="dark" className="page-x section-y grid-main">
      <SectionLabel no="00" className="col-label" data-reveal="blur">
        {about.label}
      </SectionLabel>
      <h2 className="h1 col-content" data-reveal="blur">
        <Accent text={about.statement} />
      </h2>

      <ul className="col-span-full mt-16 grid grid-cols-2 gap-x-2 gap-y-10 md:mt-24 lg:grid-cols-4 lg:gap-5" data-reveal="group">
        {about.badges.map((badge) => (
          <li key={badge.top} className="flex items-center justify-center gap-0.5 text-center md:gap-3">
            <Laurel side="left" />
            <p className="label max-md:tracking-[0.02em]">
              {badge.top}{" "}
              <span className="mt-1 block text-fg-secondary">{badge.bottom}</span>
            </p>
            <Laurel side="right" />
          </li>
        ))}
      </ul>

      <dl className="col-content mt-16 grid grid-cols-2 gap-x-5 gap-y-16 md:mt-24 lg:grid-cols-3">
        {about.stats.map((stat) => (
          <div key={stat.label} className="flex flex-col justify-between gap-12 border-t border-line pt-4">
            <dt className="label text-fg-secondary" data-reveal="blur">
              [{stat.label}]
            </dt>
            <dd className="number text-accent md:max-lg:text-[6rem]">
              <span data-reveal="number" data-value={stat.value}>
                {stat.value}
              </span>
              {stat.unit && <span data-reveal="blur">{stat.unit}</span>}
            </dd>
          </div>
        ))}
      </dl>

      <ul
        aria-label="Experience"
        className="col-content mt-16 divide-y divide-line border-y border-line md:mt-24"
        data-reveal="group"
      >
        {experience.map((job) => (
          <li key={job.company} className="grid gap-x-5 gap-y-1 py-5 md:grid-cols-3 md:items-baseline">
            <h3 className="body">{job.company}</h3>
            <p className="text-fg-secondary">{job.role}</p>
            <p className="small text-fg-muted">
              <span className="block">{job.dates}</span> <span className="block">{job.place}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
