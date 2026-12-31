"use client";

import { useEffect } from "react";
import { useLightMode, useReducedMotion } from "@/lib/media";
import { gsap } from "@/lib/motion/gsap";
import { pageTop } from "@/lib/motion/scroll";

/** Half of the 8% way. In the middle of the screen every card is at its own place. */
const HALF = 4;

/** While the page scrolls, the two left cards drift up and the two right cards drift down. */
export function CardDrift() {
  const light = useLightMode();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (light || reduced) return;
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("#work [data-work-card]").forEach((card, i) => {
        const side = i % 2 === 0 ? 1 : -1;
        gsap.fromTo(
          card,
          { yPercent: HALF * side },
          {
            yPercent: -HALF * side,
            ease: "none",
            // Places without transforms: Work itself moves while the orange section slides over it.
            scrollTrigger: {
              trigger: card,
              start: () => pageTop(card) - window.innerHeight,
              end: () => pageTop(card) + card.offsetHeight,
              scrub: 0.6,
            },
          },
        );
      });
    });
    return () => context.revert();
  }, [light, reduced]);

  return null;
}
