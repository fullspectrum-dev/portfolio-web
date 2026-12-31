import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import type { Build } from "@/content/site";
import styles from "./ProjectPanel.module.css";
import { ProjectPicture } from "./ProjectPicture";

/**
 * All project words are in the page from the start. PanelControl opens the dialog.
 * With JavaScript off, the CSS shows it as a normal block and the card links jump to it.
 */
export function ProjectPanel({ project }: { project: Build }) {
  const id = `work-${project.no}`;
  return (
    <dialog id={id} aria-labelledby={`${id}-name`} data-theme="default" data-lenis-prevent="" className={styles.panel}>
      <article>
        <div className={`flex items-center justify-between bg-surface px-4 py-5 md:px-10 ${styles.bar}`}>
          <span className="label text-accent">({project.no})</span>
          <button type="button" data-panel-close="" data-cube="link" className="label tap cursor-pointer">
            [Close]
          </button>
        </div>

        <div className="px-4 pt-6 pb-16 md:px-10 md:pt-10">
          <h3 id={`${id}-name`} className="h1">
            {project.name}
          </h3>
          <p className="small mt-3 text-fg-secondary">{project.kind}</p>

          <div className={`relative mt-10 aspect-[785/560] overflow-clip ${styles.picture}`}>
            <ProjectPicture project={project} sizes="(min-width: 768px) 48rem, 100vw" />
          </div>

          <div className="mt-10 grid gap-x-5 gap-y-4 md:grid-cols-4 md:gap-y-10">
            <h4 className="label pt-1 text-fg-muted">Problem</h4>
            <p className="body-l md:col-span-3">{project.problem}</p>

            <h4 className="label mt-8 pt-1 text-fg-muted md:mt-0">Details</h4>
            <ul className="border-t border-line md:col-span-3">
              {project.points.map((point) => (
                <li key={point} className="border-b border-line py-4 text-fg-secondary">
                  {point}
                </li>
              ))}
            </ul>

            <h4 className="label mt-8 text-fg-muted md:mt-0">Built with</h4>
            <ul className="flex flex-wrap gap-2 md:col-span-3">
              {project.tags.map((tag) => (
                <li key={tag} className="flex">
                  <Tag>{tag}</Tag>
                </li>
              ))}
            </ul>
          </div>

          {(project.url || project.repo) && (
            <div className="mt-16 flex flex-wrap gap-3">
              {project.url && <Button href={project.url}>Visit the site</Button>}
              {project.repo && (
                <Button href={project.repo} variant="outline">
                  See the code
                </Button>
              )}
            </div>
          )}
        </div>
      </article>
    </dialog>
  );
}
