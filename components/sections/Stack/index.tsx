import { stack } from "@/content/site";
import { Accent } from "@/components/ui/Accent";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Tag } from "@/components/ui/Tag";

export function Stack() {
  return (
    <section id="stack" data-theme="raised" className="page-x section-y" aria-labelledby="stack-title">
      <div className="grid-main items-end">
        <SectionLabel no="03" className="col-span-4 md:order-2 md:col-span-1 md:text-right" data-reveal="blur">
          {stack.label}
        </SectionLabel>
        <h2 id="stack-title" className="display-l col-span-4 md:col-span-3" data-reveal="liquid">
          <Accent text={stack.title} />
        </h2>
      </div>

      <ul className="mt-16 border-b border-line md:mt-24" role="list" data-reveal="group">
        {stack.rows.map((row, i) => (
          <li key={row.name} className="grid-main gap-y-4 border-t border-line py-6">
            <h3 className="body-l col-label">
              <span className="text-fg-muted">{String(i + 1).padStart(2, "0")} / </span>
              {row.name}
            </h3>
            <ul className="col-content flex flex-wrap content-center gap-2" role="list">
              {row.items.map((item) => (
                <li key={item} className="flex">
                  <Tag>{item}</Tag>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
