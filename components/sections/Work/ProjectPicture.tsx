import Image from "next/image";
import type { Build } from "@/content/site";
import { DotPicture } from "./DotPicture";

/** The real picture from public/work when there is one, else the dot drawing. Fills its parent. */
export function ProjectPicture({ project, sizes }: { project: Build; sizes: string }) {
  if (!project.image) return <DotPicture no={project.no} />;
  return <Image src={project.image} alt={`${project.name}: ${project.kind}`} fill sizes={sizes} className="object-cover" />;
}
