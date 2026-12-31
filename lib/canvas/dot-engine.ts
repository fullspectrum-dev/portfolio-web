import { gsap } from "@/lib/motion/gsap";
import { scatterPoints, shapePoints, STRIDE } from "./shapes";

const TURN = 0.22; // radians per second
const TILT = 0.36;
const START_ANGLE = 0.5;
const FLIGHT = 1.25;
const WAVE = 0.45; // the last dot starts this much later
const CAMERA = 4.2;
const LEVELS = 10; // steps of lightness, one path for each

/** Runs the dot shape in `host`. It follows the `data-shape` attribute. Returns a cleanup function. */
export function mountDots(host: HTMLElement, { small, still }: { small: boolean; still: boolean }): () => void {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const count = small ? 1100 : 1500;
  const scatter = scatterPoints(count);
  const cache = new Map<string, Float32Array>();
  const shape = () => {
    const name = host.dataset.shape ?? "cube";
    const points = cache.get(name) ?? shapePoints(name, count);
    cache.set(name, points);
    return points;
  };

  // Every dot flies from `from` (with its old speed) to `to`, over a side arc.
  const now = scatter.slice();
  const speed = new Float32Array(now.length);
  const from = now.slice();
  const push = new Float32Array(now.length);
  const arc = new Float32Array(count * 3);
  const delay = new Float32Array(count);
  const length = new Float32Array(count);
  let to = scatter;
  let flight = Infinity; // seconds since the start of the flight

  let width = 0;
  let height = 0;
  let scale = 0;
  let angle = START_ANGLE;
  let here = false; // the stage fills enough of the screen
  let seen = false; // at least a part is on screen
  let running = false;

  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.dotCanvas = "";
  Object.assign(canvas.style, { position: "absolute", zIndex: "-1", pointerEvents: "none", maxWidth: "none" });
  const oldPosition = host.style.position;
  host.style.position = "relative";
  host.append(canvas);
  // The dots have the colour of the text around them, in every mode.
  let ink = getComputedStyle(host).color;

  function flyTo(target: Float32Array) {
    if (to === target) return;
    to = target;
    if (still) {
      now.set(to);
      return;
    }
    from.set(now);
    push.set(speed);
    flight = 0;
    for (let i = 0; i < count; i++) {
      const p = i * STRIDE;
      const moving = Math.hypot(speed[p], speed[p + 1], speed[p + 2]) > 0.02;
      const wait = WAVE * (i / count);
      // A dot in the air does not stop to wait for its turn. It takes a longer way instead.
      delay[i] = moving ? 0 : wait;
      length[i] = moving ? FLIGHT + wait : FLIGHT;

      const dx = to[p] - from[p];
      const dy = to[p + 1] - from[p + 1];
      const dz = to[p + 2] - from[p + 2];
      const bend = 0.32 + 0.16 * Math.sin(i * 12.9898);
      arc[i * 3] = -dz * bend;
      arc[i * 3 + 1] = Math.hypot(dx, dy, dz) * bend * 0.35;
      arc[i * 3 + 2] = dx * bend;
    }
  }

  /** Moves all dots. The path starts with the old speed and ends at rest, so nothing jerks. */
  function move(dt: number) {
    if (flight > FLIGHT + WAVE) return;
    flight += dt;
    for (let i = 0; i < count; i++) {
      const t = Math.min(1, Math.max(0, (flight - delay[i]) / length[i]));
      const p = i * STRIDE;
      const ease = t * t * t * (t * (6 * t - 15) + 10);
      const carry = length[i] * t * (1 - t) ** 3 * (1 + 3 * t);
      const side = (4 * t * (1 - t)) ** 2;
      for (let axis = 0; axis < STRIDE; axis++) {
        const k = p + axis;
        const next =
          from[k] + (to[k] - from[k]) * ease + push[k] * carry + (axis < 3 ? arc[i * 3 + axis] * side : 0);
        speed[k] = (next - now[k]) / dt;
        now[k] = next;
      }
    }
  }

  function draw() {
    if (!ctx || !width) return;
    const cosY = Math.cos(angle);
    const sinY = Math.sin(angle);
    const cosX = Math.cos(TILT);
    const sinX = Math.sin(TILT);
    const midX = width / 2;
    const midY = height / 2;
    const dot = Math.max(0.0072 * scale, 1.05);
    const paths = Array.from({ length: LEVELS }, () => new Path2D());

    for (let i = 0; i < count; i++) {
      const p = i * STRIDE;
      const x = now[p] * cosY + now[p + 2] * sinY;
      const turned = now[p + 2] * cosY - now[p] * sinY;
      const y = now[p + 1] * cosX - turned * sinX;
      const z = now[p + 1] * sinX + turned * cosX;
      const lens = CAMERA / Math.max(1, CAMERA - z);
      const left = midX + x * lens * scale;
      const top = midY - y * lens * scale;

      // 0 is far, 1 is near.
      const near = Math.min(1, Math.max(0, z * 0.55 + 0.5));
      // Dots fade out before the edge of the canvas, so the edge is never seen.
      const inside = Math.min(1, left / (width * 0.12), (width - left) / (width * 0.12), top / 40, (height - top) / 40);
      if (inside <= 0) continue;
      const light = (0.2 + 0.8 * near ** 1.3) * inside;
      const radius = dot * Math.max(0.2, now[p + 3]) * (0.55 + 0.85 * near);
      const path = paths[Math.min(LEVELS - 1, Math.floor(light * LEVELS))];
      path.moveTo(left + radius, top);
      path.arc(left, top, radius, 0, Math.PI * 2);
    }

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = ink;
    paths.forEach((path, level) => {
      ctx.globalAlpha = (level + 1) / LEVELS;
      ctx.fill(path);
    });
  }

  const tick = (_time: number, delta: number) => {
    // After a pause the dots go on from where they were.
    const dt = Math.min(delta, 50) / 1000;
    if (document.hidden || dt <= 0) return;
    angle += TURN * dt;
    move(dt);
    draw();
  };

  function update() {
    if (still) {
      flyTo(shape());
      draw();
      return;
    }
    flyTo(here && width ? shape() : scatter);
    const run = seen && width > 0;
    if (run === running) return;
    running = run;
    if (run) {
      gsap.ticker.add(tick);
      return;
    }
    gsap.ticker.remove(tick);
    // Out of sight: finish the flight, so the next visit starts from everywhere again.
    now.set(to);
    speed.fill(0);
    flight = Infinity;
  }

  function resize() {
    const { offsetWidth: w, offsetHeight: h } = host;
    if (!w || !h) {
      width = 0;
      here = false;
      seen = false;
      update();
      return;
    }
    // The canvas is larger than its place, so dots can come from far. It never passes the window side.
    const box = host.getBoundingClientRect();
    const room = Math.min(box.left, document.documentElement.clientWidth - box.right, w * 0.4);
    const bleedX = Math.max(0, Math.floor(room));
    const bleedY = Math.floor(Math.min(h * 0.2, 80));
    width = w + bleedX * 2;
    height = h + bleedY * 2;
    scale = Math.min(w * 0.45, h * 0.41);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    Object.assign(canvas.style, {
      left: `${-bleedX}px`,
      top: `${-bleedY}px`,
      width: `${width}px`,
      height: `${height}px`,
    });
    ctx?.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    update();
    draw();
  }

  const sizes = new ResizeObserver(resize);
  const shapes = new MutationObserver(update);
  const mode = new MutationObserver(() => {
    ink = getComputedStyle(host).color;
    draw();
  });
  const screen = new IntersectionObserver(
    (entries) => {
      const { isIntersecting, intersectionRatio } = entries[entries.length - 1];
      seen = isIntersecting;
      here = intersectionRatio > (here ? 0.45 : 0.6);
      update();
    },
    { threshold: [0, 0.45, 0.6, 1] },
  );
  resize();
  sizes.observe(host);
  shapes.observe(host, { attributes: true, attributeFilter: ["data-shape"] });
  screen.observe(host);
  mode.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });

  return () => {
    sizes.disconnect();
    shapes.disconnect();
    mode.disconnect();
    screen.disconnect();
    gsap.ticker.remove(tick);
    canvas.remove();
    host.style.position = oldPosition;
  };
}
