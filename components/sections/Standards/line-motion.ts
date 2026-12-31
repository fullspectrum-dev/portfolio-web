import { gsap } from "@/lib/motion/gsap";

const SPEED = 60; // px per second
const MAX_BOOST = 8;
/** Page scroll of this many px per second adds one time the speed. */
const SCROLL_PER_BOOST = 250;
const DRAG_START = 4; // px

/** Part of the way to a goal after `dt` seconds. After 4 × `time` it is done. */
const approach = (dt: number, time: number) => 1 - Math.exp(-dt / time);

/**
 * Moves the track to the left without an end. The first list in the track is the real one,
 * the others are copies of the same width. Returns the function that stops everything.
 */
export function startLine(
  line: HTMLElement,
  track: HTMLElement,
  isPaused: () => boolean,
  onCopies: (count: number) => void,
): () => void {
  const list = track.firstElementChild as HTMLElement;
  const setX = gsap.quickSetter(track, "x", "px") as (value: number) => void;

  let width = 0;
  let x = 0; // without limits. `render` brings it into one list width.
  let rate = 1; // times SPEED, below 0 to the right
  let thrown = 0; // px per second
  let glide = 0; // px that the arrow keys still have to move
  let scrollSpeed = 0;
  let lastScroll = 0;
  let hovered = false;
  let focused = false;
  let drag: { id: number; from: number; last: number; time: number; speed: number; moved: boolean } | null = null;
  let blockClick = false;

  const render = () => {
    if (width) setX(-gsap.utils.wrap(0, width, -x));
  };

  const tick = (_time: number, delta: number) => {
    const dt = Math.min(delta, 100) / 1000;
    if (!dt) return;

    const scrolled = (window.scrollY - lastScroll) / dt;
    lastScroll = window.scrollY;
    scrollSpeed += (scrolled - scrollSpeed) * approach(dt, 0.08);

    const scrolling = Math.abs(scrollSpeed) > 30;
    const still = isPaused() || hovered || focused || drag !== null;
    if (still) {
      rate -= rate * approach(dt, 0.1);
    } else if (scrolling) {
      const boost = Math.min(MAX_BOOST, 1 + Math.abs(scrollSpeed) / SCROLL_PER_BOOST);
      rate += (Math.sign(scrollSpeed) * boost - rate) * approach(dt, 0.1);
    } else {
      rate += (1 - rate) * approach(dt, 0.4);
    }

    const glided = glide * approach(dt, 0.12);
    glide -= glided;
    x += glided - SPEED * rate * dt;
    if (!drag) x += thrown * dt;
    thrown -= thrown * approach(dt, 0.5);
    render();
  };

  const cardStep = () => width / list.children.length;
  /** Brings the card with this number to the left side. Numbers go on after the last card. */
  const glideTo = (card: number) => {
    thrown = 0;
    glide = -card * cardStep() - x;
  };

  const onKey = (event: KeyboardEvent) => {
    if (event.target !== line || event.ctrlKey || event.metaKey || event.altKey) return;
    const way = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!way) return;
    event.preventDefault();
    focused = true;
    const place = -(x + glide) / cardStep();
    glideTo(way > 0 ? Math.floor(place + 0.05) + 1 : Math.ceil(place - 0.05) - 1);
  };

  const onFocus = (event: FocusEvent) => {
    const target = event.target as HTMLElement;
    focused = target.matches(":focus-visible");
    const card = [...list.children].findIndex((item) => item.contains(target));
    if (focused && card >= 0) glideTo(Math.round((-x / width - card / list.children.length)) * list.children.length + card);
  };
  const onBlur = () => {
    focused = false;
  };

  const onEnter = (event: PointerEvent) => {
    hovered = event.pointerType === "mouse";
  };
  const onLeave = () => {
    hovered = false;
  };

  const onDown = (event: PointerEvent) => {
    blockClick = false;
    if (!event.isPrimary || event.button) return;
    const { pointerId, clientX, timeStamp } = event;
    drag = { id: pointerId, from: clientX, last: clientX, time: timeStamp, speed: 0, moved: false };
    thrown = glide = 0;
  };
  const onMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    if (!event.buttons) return stopDrag();
    if (!drag.moved) {
      if (Math.abs(event.clientX - drag.from) < DRAG_START) return;
      drag.moved = blockClick = true;
      drag.last = event.clientX;
      line.setPointerCapture(event.pointerId);
      line.dataset.dragging = "";
    }
    const moved = event.clientX - drag.last;
    const time = Math.max(event.timeStamp - drag.time, 1) / 1000;
    drag.speed += (moved / time - drag.speed) * approach(time, 0.04);
    drag.last = event.clientX;
    drag.time = event.timeStamp;
    x += moved;
    render();
  };
  const onUp = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    // A stop before the release is not a throw.
    if (drag.moved && event.timeStamp - drag.time < 100) thrown = gsap.utils.clamp(-4000, 4000, drag.speed);
    stopDrag();
  };
  const stopDrag = () => {
    drag = null;
    delete line.dataset.dragging;
  };
  const onClick = (event: MouseEvent) => {
    if (blockClick) event.preventDefault();
    blockClick = false;
  };
  const noNativeDrag = (event: DragEvent) => event.preventDefault();

  const size = new ResizeObserver(() => {
    const next = list.getBoundingClientRect().width;
    if (!next) return;
    if (width) x *= next / width;
    width = next;
    onCopies(Math.ceil(line.clientWidth / width));
    render();
  });
  size.observe(line);
  size.observe(list);

  const view = new IntersectionObserver((entries) => {
    gsap.ticker.remove(tick);
    if (!entries[entries.length - 1].isIntersecting) return;
    lastScroll = window.scrollY;
    scrollSpeed = 0;
    gsap.ticker.add(tick);
  });
  view.observe(line);

  // The browser may have scrolled the area before it became a moving line.
  line.scrollLeft = 0;

  const listeners = new AbortController();
  const { signal } = listeners;
  line.addEventListener("keydown", onKey, { signal });
  line.addEventListener("focusin", onFocus, { signal });
  line.addEventListener("focusout", onBlur, { signal });
  line.addEventListener("pointerenter", onEnter, { signal });
  line.addEventListener("pointerleave", onLeave, { signal });
  line.addEventListener("pointerdown", onDown, { signal });
  line.addEventListener("pointermove", onMove, { signal });
  line.addEventListener("pointerup", onUp, { signal });
  line.addEventListener("pointercancel", stopDrag, { signal });
  line.addEventListener("click", onClick, { signal, capture: true });
  line.addEventListener("dragstart", noNativeDrag, { signal });

  return () => {
    listeners.abort();
    size.disconnect();
    view.disconnect();
    gsap.ticker.remove(tick);
    stopDrag();
    gsap.set(track, { clearProps: "transform" });
  };
}
