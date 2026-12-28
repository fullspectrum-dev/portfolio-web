import { doors } from "@/content/home";
import { labels } from "@/content/labels";
import { openProjects, projectsHeading } from "@/content/projects";
import { serviceGroups, servicesHeading } from "@/content/services";
import { site } from "@/content/site";

export const dynamic = "force-static";

const isFilled = (text: string) => text !== "" && !text.startsWith("[");

function services() {
  return serviceGroups.flatMap((group) => [
    `### ${group.name}${group.note ? ` (${group.note.toLowerCase()})` : ""}`,
    "",
    ...group.services.map((s) => `- ${s.name}: ${s.text}`),
    "",
    `${labels.services.whoFor}: ${group.whoFor}`,
    "",
    `${labels.services.whatYouGet}:`,
    ...group.whatYouGet.map((item) => `- ${item}`),
    ...(isFilled(group.price) ? ["", `${labels.services.price} ${group.price}`] : []),
    "",
  ]);
}

function work() {
  return openProjects.flatMap((project) => [
    `### ${project.name}`,
    "",
    ...[
      { name: "What it is", text: project.what },
      { name: "Status", text: project.status },
      { name: "Link", text: project.link },
      { name: labels.work.problem, text: project.problem },
      { name: labels.work.built, text: project.built },
      { name: labels.work.result, text: project.result },
    ]
      .filter(({ text }) => isFilled(text))
      .map(({ name, text }) => `- ${name}: ${text}`),
    "",
  ]);
}

function contact() {
  return [
    `- WhatsApp: https://wa.me/${site.whatsapp}`,
    `- Phone: ${site.phoneLabel}`,
    ...(site.email ? [`- Email: ${site.email}`] : []),
    ...(site.bookingUrl ? [`- Book a call: ${site.bookingUrl}`] : []),
    ...Object.entries(site.social).map(([name, url]) => `- ${name}: ${url}`),
  ];
}

function pages() {
  return [
    `- [Home](${site.url}/)`,
    `- [${doors.local.door}](${site.url}/?for=local)`,
    `- [${doors.startup.door}](${site.url}/?for=startup)`,
    `- [Services](${site.url}/services)`,
    ...openProjects.map((p) => `- [${p.name}](${site.url}/work/${p.slug})`),
  ];
}

export function GET() {
  const text = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `## ${servicesHeading}`,
    "",
    ...services(),
    `## ${projectsHeading}`,
    "",
    ...work(),
    "## Contact",
    "",
    ...contact(),
    "",
    "## Pages",
    "",
    ...pages(),
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
