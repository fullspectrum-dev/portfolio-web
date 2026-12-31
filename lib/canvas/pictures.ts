import { gsap } from "@/lib/motion/gsap";
import { fadeOnArrival } from "./fade";
import { alreadySeen, whenArrived } from "./near";
import { createPictureView, type PictureView } from "./picture-view";

type Source = HTMLImageElement | HTMLCanvasElement;

/** Resolves when an image has its file. A drawing is checked later, with isEmpty. */
async function ready(source: Source): Promise<void> {
  if (source instanceof HTMLCanvasElement) return;
  if (!source.complete) {
    await new Promise<void>((resolve, reject) => {
      source.addEventListener("load", () => resolve(), { once: true });
      source.addEventListener("error", () => reject(new Error("picture")), { once: true });
    });
  }
  await source.decode();
}

/** A drawing that did not start yet still has the default canvas size. */
const isEmpty = (source: Source) =>
  source instanceof HTMLCanvasElement && source.width === 300 && source.height === 150;

/**
 * Lays the view over the picture and plays the dissolve. The plain element is hidden only while
 * the view covers it, and `end` always brings it back.
 */
function cover(source: Source, view: PictureView) {
  const state = { progress: 0 };
  const tween = gsap.to(state, { progress: 1, duration: 1.8, ease: "power2.inOut", paused: true });

  // Slow frames are common while the visitor scrolls. The dissolve waits for them and does not jump.
  const tick = (_time: number, delta: number) => {
    tween.time(tween.time() + Math.min(delta, 50) / 1000);
    view.draw(state.progress);
    if (tween.progress() === 1) end();
  };
  const end = () => {
    gsap.ticker.remove(tick);
    tween.kill();
    source.style.opacity = "";
    view.canvas.removeEventListener("webglcontextlost", end);
    view.destroy();
  };

  view.canvas.addEventListener("webglcontextlost", end);
  view.draw(0);
  (source.closest("picture") ?? source).after(view.canvas);
  source.style.opacity = "0";

  const play = () => {
    if (isEmpty(source) || view.lost()) {
      end();
      return;
    }
    view.copy();
    gsap.ticker.add(tick);
  };
  return { play, end };
}

/** Project pictures: dissolve in when they arrive, then only the plain element stays. */
export function dissolveOnArrival(area: HTMLElement, source: Source): () => void {
  let alive = true;
  let stop = () => {};

  ready(source)
    .then(() => createPictureView(source))
    .then(
      (view) => {
        if (!alive || alreadySeen(area)) {
          view?.destroy();
          return;
        }
        if (!view) {
          stop = fadeOnArrival(area, source);
          return;
        }
        const effect = cover(source, view);
        const cancel = whenArrived(area, effect.play, effect.end);
        stop = () => {
          cancel();
          effect.end();
        };
      },
      () => {}, // The file did not load. The browser shows the text of the picture.
    );

  return () => {
    alive = false;
    stop();
  };
}
