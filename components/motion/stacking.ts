import { ScrollTrigger } from "@/lib/motion/gsap";

const SHIFT = 0.18;
const SHADE = 0.6;

/**
 * The orange section slides over the Work section, and the footer comes out from under the page.
 * Work has a transform only during the slide. At every other moment its links, dialogs and
 * fixed parts behave as normal, and nothing around the sticky Process stage is transformed.
 */
export function startStacking(): () => void {
  const undo: (() => void)[] = [];
  const work = document.getElementById("work");
  const process = document.getElementById("process");

  if (work && process) {
    // The dark layer belongs to the orange section: it covers the window above it.
    const shade = document.createElement("div");
    shade.setAttribute("aria-hidden", "true");
    shade.style.cssText =
      "position:absolute;inset:auto 0 100%;height:100lvh;background:var(--color-ink);opacity:0;pointer-events:none";
    process.append(shade);
    process.style.position = "relative";
    process.style.zIndex = "1";

    let distance = 0;
    const apply = (progress: number) => {
      const moving = progress > 0 && progress < 1;
      work.style.transform = moving ? `translate3d(0, ${(distance * progress).toFixed(1)}px, 0)` : "";
      shade.style.opacity = moving ? String(SHADE * progress) : "0";
    };
    const trigger = ScrollTrigger.create({
      trigger: process,
      start: "top bottom",
      end: "top top",
      onRefresh: (self) => {
        // 18% of a very tall section would be more than one window. Then it would run away from the scroll.
        distance = Math.min(work.offsetHeight * SHIFT, window.innerHeight * 0.6);
        apply(self.progress);
      },
      onUpdate: (self) => apply(self.progress),
    });
    undo.push(() => {
      trigger.kill();
      shade.remove();
      work.style.transform = process.style.position = process.style.zIndex = "";
    });
  }

  const footer = document.querySelector<HTMLElement>("footer");
  const content = footer?.querySelector<HTMLElement>("[data-footer-content]");
  const shade = footer?.querySelector<HTMLElement>("[data-footer-shade]");
  if (footer && content && shade) {
    const apply = (progress: number) => {
      const moving = progress > 0 && progress < 1;
      content.style.transform = moving ? `translate3d(0, ${(-100 * SHIFT * (1 - progress)).toFixed(2)}%, 0)` : "";
      shade.style.opacity = moving ? String(SHADE * (1 - progress)) : "";
    };
    const trigger = ScrollTrigger.create({
      trigger: footer,
      start: "top bottom",
      end: "bottom bottom",
      onRefresh: (self) => apply(self.progress),
      onUpdate: (self) => apply(self.progress),
    });
    undo.push(() => {
      trigger.kill();
      content.style.transform = shade.style.opacity = "";
    });
  }

  return () => undo.forEach((run) => run());
}
