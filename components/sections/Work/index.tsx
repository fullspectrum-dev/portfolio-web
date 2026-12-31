import { Accent } from "@/components/ui/Accent";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { contact, parts, work } from "@/content/site";
import { CardDrift } from "./CardDrift";
import { PanelControl } from "./PanelControl";
import { PartRows } from "./PartRows";
import { ProjectCard } from "./ProjectCard";
import { ProjectPanel } from "./ProjectPanel";

export function Work() {
  return (
    <section id="work" data-theme="default" className="page-x section-y">
      <div className="grid-main items-end">
        <h2 className="display-l col-span-full md:col-span-3" data-reveal="liquid">
          <Accent text={work.title} />
        </h2>
        <SectionLabel no="01" className="col-span-full md:col-span-1 md:text-right" data-reveal="blur">
          {work.label}
        </SectionLabel>
      </div>

      <ul className="mt-12 grid items-start gap-12 md:mt-20 md:grid-cols-5 md:gap-x-10 md:gap-y-20 lg:grid-cols-3 lg:gap-40">
        {work.featured.map((project) => (
          <ProjectCard key={project.no} project={project} />
        ))}
      </ul>

      <div className="mt-24 md:mt-40">
        {work.featured.map((project) => (
          <ProjectPanel key={project.no} project={project} />
        ))}
        <PartRows />
      </div>

      <p className="display-l mt-24 text-center text-balance md:mt-40">
        <a href={contact.github} target="_blank" rel="noopener noreferrer" data-cube="link" className="group inline-block">
          <span className="mr-[0.18em] inline-flex gap-[0.08em]" aria-hidden="true" data-end-squares="">
            <span className="size-[0.12em] bg-fg group-hover:bg-orange" />
            <span className="size-[0.12em] bg-fg group-hover:bg-orange" />
            <span className="size-[0.12em] bg-fg group-hover:bg-orange" />
          </span>
          <span data-reveal="liquid">{parts.end}</span>
        </a>
      </p>

      <CardDrift />
      <PanelControl />
    </section>
  );
}
