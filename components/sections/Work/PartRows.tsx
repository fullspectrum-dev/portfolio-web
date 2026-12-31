import { Arrow } from "@/components/ui/Arrow";
import { Tag } from "@/components/ui/Tag";
import { parts, work } from "@/content/site";
import { ProjectPicture } from "./ProjectPicture";
import { RowPicture } from "./RowPicture";

const pictures = work.featured
  .filter((project) => parts.rows.some((row) => row.parent === project.no))
  .map((project) => ({ no: project.no, picture: <ProjectPicture project={project} sizes="18rem" /> }));

/**
 * [data-part-rows] is the area the tilted picture moves in,
 * [data-parent] on a row is the project whose picture it shows.
 */
export function PartRows() {
  return (
    <div>
      <h3 className="label text-fg-muted" data-reveal="blur">
        {parts.label}
      </h3>
      <div className="relative mt-6" data-part-rows="">
        <ul className="border-t border-line" data-reveal="group">
          {parts.rows.map((row) => (
            <li key={row.no} className="border-b border-line">
              <a
                href={`#work-${row.parent}`}
                aria-haspopup="dialog"
                data-cube="row"
                data-parent={row.parent}
                className="group grid grid-cols-[2.5rem_1fr] items-center gap-y-3 py-6 md:grid-cols-4 md:gap-x-5"
              >
                <span className="small text-accent">{row.no}</span>
                <span className="h2 flex items-center gap-4 group-hover:text-orange md:col-span-2">
                  {row.name}
                  <span
                    className="shrink-0 -translate-x-2 translate-y-2 text-[0.6em] opacity-0 transition-[opacity,translate] duration-500 ease-expo group-hover:translate-0 group-hover:opacity-100 group-focus-visible:translate-0 group-focus-visible:opacity-100"
                    data-row-arrow=""
                  >
                    <Arrow direction="up-right" />
                  </span>
                </span>
                <span className="col-start-2 flex flex-wrap gap-2 md:col-start-auto md:justify-end">
                  {row.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <RowPicture pictures={pictures} />
      </div>
    </div>
  );
}
