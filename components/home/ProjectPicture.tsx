import Image from "next/image";
import { Kolam } from "@/components/shared/Kolam";
import type { Project } from "@/content/projects";

/** The project's picture. While there is none, its own kolam on a raised panel. */
export function ProjectPicture({
  project,
  draw,
  sizes = "(min-width: 64rem) 40vw, 92vw",
}: {
  project: Project;
  draw?: "load";
  sizes?: string;
}) {
  if (project.image) {
    return <Image src={project.image} alt={`Picture of ${project.name}`} fill sizes={sizes} className="object-cover object-top" />;
  }
  return (
    <div className="absolute inset-0 bg-night-2 p-[8%]">
      <Kolam text={project.name} draw={draw} strokeWidth={11} className="h-full" />
    </div>
  );
}
