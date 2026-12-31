import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { setLenis } from "@/lib/motion/scroll";

/** Lenis, moved by the GSAP ticker. Full mode only, so phones do not load it. */
export function startSmoothScroll(): () => void {
  let stop = () => {};
  let stopped = false;

  import("lenis").then(({ default: Lenis }) => {
    if (stopped) return;
    const lenis = new Lenis({ lerp: 0.1 });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenis(lenis);
    stop = () => {
      setLenis(null);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  });

  return () => {
    stopped = true;
    stop();
  };
}
