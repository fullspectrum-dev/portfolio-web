import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { nameFit, ProjectName } from "@/components/home/ProjectName";
import { ProjectPicture } from "@/components/home/ProjectPicture";
import { ActionLink } from "@/components/shared/ActionLink";
import { labels } from "@/content/labels";
import { openProjects } from "@/content/projects";
import styles from "./work.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return openProjects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = openProjects.find((p) => p.slug === slug);
  if (!project) return {};
  return {
    title: project.name,
    description: labels.work.description(project.name, project.what),
    alternates: { canonical: `/work/${slug}` },
  };
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const index = openProjects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = openProjects[index];
  const next = openProjects[(index + 1) % openProjects.length];
  const story = [
    { title: labels.work.problem, text: project.problem },
    { title: labels.work.built, text: project.built },
    { title: labels.work.result, text: project.result },
  ];

  return (
    <main id="main" className={`wrap ${styles.page}`}>
      <h1 style={nameFit([project.name])}>
        <ProjectName name={project.name} />
      </h1>

      <div className={styles.intro}>
        <div className={styles.facts}>
          <p className="type-medium">{project.what}</p>
          <p className="quiet">{project.status}</p>
          {project.link.startsWith("http") ? (
            <ActionLink href={project.link}>{labels.work.open(project.name)}</ActionLink>
          ) : (
            <p className="quiet">{project.link}</p>
          )}
        </div>
        <div className={styles.picture}>
          <ProjectPicture project={project} draw="load" sizes="(min-width: 60rem) 62vw, 92vw" />
        </div>
      </div>

      <div className={styles.story}>
        {story.map(({ title, text }) => (
          <section key={title} className={styles.part}>
            <h2 className="type-large">{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>

      {next !== project && (
        <Link href={`/work/${next.slug}`} className={styles.next} style={nameFit([next.name])}>
          <span className="quiet">{labels.work.next}</span>
          <ProjectName name={next.name} />
        </Link>
      )}
    </main>
  );
}
