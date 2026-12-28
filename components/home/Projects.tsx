import Link from "next/link";
import { projects, projectsHeading } from "@/content/projects";
import { ProjectList } from "./ProjectList";
import { nameFit, ProjectName } from "./ProjectName";
import { ProjectPicture } from "./ProjectPicture";
import styles from "./Projects.module.css";
import { ServiceDraw } from "./ServiceDraw";

export function Projects() {
  return (
    <section id="projects" data-section="projects" className="section">
      <div className="wrap">
        <h2 className="type-large">{projectsHeading}</h2>
        <ProjectList className={styles.list} style={nameFit(projects.map((p) => p.name))}>
          {projects.map((project, i) => (
            <li key={project.slug} className={styles.row} data-active={i === 0 ? "" : undefined}>
              <div className={styles.words}>
                <h3>
                  {project.soon ? (
                    <span className={styles.open}>
                      <ProjectName name={project.name} />
                    </span>
                  ) : (
                    <Link href={`/work/${project.slug}`} className={styles.open}>
                      <ProjectName name={project.name} />
                    </Link>
                  )}
                </h3>
                <p className={styles.meta}>
                  <span>{project.what}</span>
                  {project.status && <span>{project.status}</span>}
                </p>
                <span className={styles.line} aria-hidden />
              </div>
              <div className={styles.rail}>
                <ServiceDraw className={styles.picture}>
                  <ProjectPicture project={project} />
                </ServiceDraw>
              </div>
            </li>
          ))}
        </ProjectList>
      </div>
    </section>
  );
}
