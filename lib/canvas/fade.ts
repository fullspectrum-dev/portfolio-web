import { gsap } from "@/lib/motion/gsap";
import { alreadySeen, whenArrived } from "./near";

/** The plain reveal: a 1s fade. Returns a cleanup function that shows the picture at once. */
function fadePicture(source: HTMLElement): () => void {
  const show = () => gsap.set(source, { clearProps: "opacity" });
  const tween = gsap.fromTo(
    source,
    { opacity: 0 },
    { opacity: 1, duration: 1, ease: "power2.out", onComplete: show },
  );
  return () => {
    tween.kill();
    show();
  };
}

/** Hides a picture that is still below the window, and fades it in when it arrives. */
export function fadeOnArrival(area: Element, source: HTMLElement): () => void {
  if (alreadySeen(area)) return () => {};
  gsap.set(source, { opacity: 0 });
  let stop = () => {
    gsap.set(source, { clearProps: "opacity" });
  };
  const cancel = whenArrived(
    area,
    () => {
      stop = fadePicture(source);
    },
    () => stop(),
  );
  return () => {
    cancel();
    stop();
  };
}
