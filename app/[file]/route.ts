import { contact, experience, hero, site, stack, work } from "@/content/site";

// robots.txt, llms.txt and sitemap.xml, written as plain files at build time.
// sitemap.xml exists only when `site.url` is filled.

const plain = (text: string) => text.replace(/\*/g, "");
const home = site.url ? new URL("/", site.url).href : "";

const files: Record<string, () => string> = {
  "robots.txt": () =>
    ["User-agent: *", "Allow: /", ...(home ? ["", `Sitemap: ${home}sitemap.xml`] : []), ""].join("\n"),

  "llms.txt": () =>
    [
      `# ${site.person} — ${site.name}`,
      "",
      `> ${site.role}. ${hero.lead}`,
      "",
      "## Work",
      "",
      ...work.featured.map((item) => `- ${item.name}: ${item.kind.replace(/\.$/, "")}. ${plain(item.problem)}`),
      "",
      "## Experience",
      "",
      ...experience.map((job) => `- ${job.role}, ${job.company} (${job.dates}, ${job.place})`),
      "",
      "## Skills",
      "",
      ...stack.rows.map((row) => `- ${row.name}: ${row.items.join(", ")}`),
      "",
      "## Contact",
      "",
      ...(home ? [`- Website: ${home}`] : []),
      `- Email: ${contact.email}`,
      `- LinkedIn: ${contact.linkedin}`,
      `- GitHub: ${contact.github}`,
      `- LeetCode: ${contact.leetcode}`,
      `- GeeksforGeeks: ${contact.geeksforgeeks}`,
      "",
    ].join("\n"),

  ...(home && {
    "sitemap.xml": () =>
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${home}</loc></url></urlset>\n`,
  }),
};

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(files).map((file) => ({ file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const type = file.endsWith(".xml") ? "application/xml" : "text/plain";
  return new Response(files[file]?.() ?? "", { headers: { "Content-Type": `${type}; charset=utf-8` } });
}
