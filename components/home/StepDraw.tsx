"use client";

import { useEffect, useRef } from "react";

/**
 * Sets --drawn from 0 to 1 while the visitor scrolls past. Until this runs, and with
 * reduced motion, --drawn is not set and the line is complete.
 */
export function StepDraw({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let stop = () => {};
    let gone = false;

    const start = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (gone) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          el,
          { "--drawn": 0 },
          {
            "--drawn": 1,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 62%", scrub: 0.4 },
          },
        );
      });
      // Sections above can change height, for example when a service opens.
      let timer = 0;
      const resize = new ResizeObserver(() => {
        clearTimeout(timer);
        timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
      });
      resize.observe(document.body);
      stop = () => {
        clearTimeout(timer);
        resize.disconnect();
        media.revert();
      };
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        void start();
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(el);

    return () => {
      gone = true;
      near.disconnect();
      stop();
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
