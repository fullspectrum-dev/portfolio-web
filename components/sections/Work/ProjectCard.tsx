import { Tag } from "@/components/ui/Tag";
import type { Build } from "@/content/site";
import { ProjectPicture } from "./ProjectPicture";
import styles from "./Work.module.css";

const SIZES = {
  wide: {
    card: "md:col-span-3 md:mt-16 lg:col-span-2 lg:mt-[7.5rem]",
    picture: "md:aspect-[760/542]",
    sizes: "(min-width: 768px) 63vw, 100vw",
  },
  tall: {
    card: "md:col-span-2 lg:col-span-1",
    picture: "md:aspect-[555/680]",
    sizes: "(min-width: 768px) 37vw, 100vw",
  },
};

/**
 * [data-work-card] is the part that drifts (CardDrift). On hover
 * [data-picture-mask] closes and [data-picture-zoom] grows (Work.module.css).
 */
export function ProjectCard({ project }: { project: Build }) {
  const size = SIZES[project.size];
  return (
    <li className={size.card} data-work-card={project.no}>
      <a href={`#work-${project.no}`} aria-haspopup="dialog" className={`group block ${styles.card}`}>
        <div className={`relative aspect-[785/560] ${size.picture}`} data-cube="picture">
          <div className={`absolute inset-0 overflow-clip ${styles.mask}`} data-reveal="picture" data-picture-mask="">
            <div className={`absolute inset-0 ${styles.zoom}`} data-picture-zoom="">
              <ProjectPicture project={project} sizes={size.sizes} />
            </div>
          </div>
          <div className="absolute inset-x-4 top-4 flex flex-wrap justify-end gap-2">
            {project.tags.map((tag) => (
              <Tag key={tag} className="bg-paper text-ink">
                {tag}
              </Tag>
            ))}
          </div>
        </div>
        <div className="mt-5" data-reveal="group">
          <div className="flex items-baseline justify-between gap-5">
            <h3 className="h3 group-hover:text-orange">{project.name}</h3>
            <span className="small text-accent">{project.no}</span>
          </div>
          <p className="small mt-1 text-fg-secondary">{project.kind}</p>
        </div>
      </a>
    </li>
  );
}
