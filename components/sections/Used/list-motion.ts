import { gsap } from "@/lib/motion/gsap";

const LOOP_TIME = 40; // seconds

/** The rest of a division, also right for numbers below 0. */
const rest = (value: number, size: number) => ((value % size) + size) % size;

/**
 * Moves the names up without an end. There are no copies: a name that left at the top comes back
 * at the bottom, so the list must be at least one row taller than the window. The name in the middle
 * is active, or the one under the mouse, or the one with the keyboard focus.
 * Returns the function that stops everything.
 */
export function startList(area: HTMLElement, list: HTMLElement, onActive: (index: number) => void): () => void {
  const rows = [...list.children] as HTMLElement[];
  const setters = rows.map((row) => gsap.quickSetter(row, "y", "px") as (value: number) => void);

  let rowHeight = 0;
  let height = 0;
  let view = 0;
  let offset = 0;
  let glide = 0;
  let speed = 1;
  let active = 0;
  let mouseY: number | null = null;
  let focused: number | null = null;

  const activate = (index: number) => {
    if (index === active) return;
    active = index;
    onActive(index);
  };
  const indexAt = (y: number) => Math.floor(rest(y + offset, height) / rowHeight) % rows.length;

  const render = () => {
    rows.forEach((_, i) => {
      const place = i * rowHeight;
      setters[i](rest(place - offset + rowHeight, height) - rowHeight - place);
    });
  };

  /** The way from now to the place where this row is in the middle. */
  const toMiddle = (index: number) => {
    const way = rest((index + 0.5) * rowHeight - view / 2 - offset, height);
    return way > height / 2 ? way - height : way;
  };

  const tick = (_time: number, delta: number) => {
    if (!height) return;
    const dt = Math.min(delta, 100) / 1000;
    if (mouseY !== null) {
      speed = glide = 0;
      const y = mouseY - area.getBoundingClientRect().top;
      if (y >= 0 && y < view) activate(indexAt(y));
      return;
    }
    const glided = glide * (1 - Math.exp(-dt / 0.12));
    glide -= glided;
    offset += glided;
    if (focused === null) {
      speed += (1 - speed) * (1 - Math.exp(-dt / 0.3));
      offset += (height / LOOP_TIME) * speed * dt;
      activate(indexAt(view / 2));
    } else {
      speed = 0;
      activate(focused);
    }
    render();
  };

  const onMouse = (event: PointerEvent) => {
    if (event.pointerType === "mouse") mouseY = event.clientY;
  };
  const onLeave = () => {
    mouseY = null;
  };
  const rowOf = (event: Event) => rows.findIndex((row) => row.contains(event.target as Node));
  const onFocus = (event: FocusEvent) => {
    if (!(event.target as Element).matches(":focus-visible")) return;
    focused = rowOf(event);
    glide = toMiddle(focused);
  };
  const onBlur = () => {
    focused = null;
  };
  /** A tap brings the name to the middle. */
  const onClick = (event: MouseEvent) => {
    const row = rowOf(event);
    if (row >= 0) glide = toMiddle(row);
  };

  const size = new ResizeObserver(() => {
    const middle = height ? (offset + view / 2) / height : 0.5 / rows.length;
    rowHeight = rows[0].getBoundingClientRect().height;
    height = rowHeight * rows.length;
    view = area.clientHeight;
    offset = middle * height - view / 2;
    render();
  });
  size.observe(area);
  size.observe(rows[0]);

  const visible = new IntersectionObserver((entries) => {
    gsap.ticker.remove(tick);
    if (entries[entries.length - 1].isIntersecting) gsap.ticker.add(tick);
  });
  visible.observe(area);

  const listeners = new AbortController();
  const { signal } = listeners;
  area.addEventListener("pointerenter", onMouse, { signal });
  area.addEventListener("pointermove", onMouse, { signal });
  area.addEventListener("pointerleave", onLeave, { signal });
  area.addEventListener("focusin", onFocus, { signal });
  area.addEventListener("focusout", onBlur, { signal });
  area.addEventListener("click", onClick, { signal });

  return () => {
    listeners.abort();
    size.disconnect();
    visible.disconnect();
    gsap.ticker.remove(tick);
    gsap.set(rows, { clearProps: "transform" });
  };
}
