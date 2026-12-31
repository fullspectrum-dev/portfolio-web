"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useLightMode, useReducedMotion } from "@/lib/media";
import { gsap } from "@/lib/motion/gsap";
import styles from "./Work.module.css";

/** Sideways the picture makes only this part of the way of the mouse. */
const SIDEWAYS = 0.12;

/**
 * The tilted picture over the "Inside the work" rows. Its parent is the area it reacts to,
 * and the row under the mouse says with [data-parent] which picture to show.
 * Only for a mouse. The frame has visibility: hidden while no row is hovered.
 */
export function RowPicture({ pictures }: { pictures: { no: string; picture: ReactNode }[] }) {
  const follow = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const light = useLightMode();
  const reduced = useReducedMotion();
  const off = light || reduced;

  useEffect(() => {
    const followEl = follow.current;
    const frameEl = frame.current;
    const area = followEl?.parentElement;
    if (off || !followEl || !frameEl || !area) return;

    const layers = new Map(
      [...frameEl.querySelectorAll<HTMLElement>("[data-layer]")].map((layer) => [layer.dataset.layer, layer]),
    );
    const moveX = gsap.quickTo(followEl, "x", { duration: 0.9, ease: "power3.out" });
    const moveY = gsap.quickTo(followEl, "y", { duration: 0.6, ease: "power3.out" });
    const mouse = { x: 0, y: 0 };
    let shown: string | undefined;
    let top = 0;

    /** `jump` puts the picture at the mouse at once, for the moment it opens. */
    const place = (jump = false) => {
      const box = area.getBoundingClientRect();
      const x = (mouse.x - box.left - box.width / 2) * SIDEWAYS;
      const y = mouse.y - box.top - followEl.offsetHeight / 2;
      if (jump) {
        moveX(x, x);
        moveY(y, y);
      } else {
        moveX(x);
        moveY(y);
      }
    };

    const show = (no: string | undefined) => {
      const layer = layers.get(no);
      if (!layer || no === shown) return;
      if (!shown) {
        gsap.killTweensOf(frameEl);
        gsap.set(frameEl, { visibility: "visible", clipPath: "none" });
        gsap.set([...layers.values()], { visibility: "hidden" });
        place(true);
      }
      shown = no;
      // The new picture opens on top of the old one, from the bottom edge to the top edge.
      gsap.set(layer, { visibility: "inherit", zIndex: ++top });
      gsap.fromTo(
        layer,
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.out", overwrite: true },
      );
      gsap.fromTo(
        layer.firstElementChild,
        { yPercent: 25 },
        { yPercent: 0, duration: 0.9, ease: "expo.out", overwrite: true },
      );
    };

    const hide = () => {
      if (!shown) return;
      shown = undefined;
      gsap.fromTo(
        frameEl,
        { clipPath: "inset(0% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.5,
          ease: "power3.out",
          overwrite: true,
          onComplete: () => gsap.set(frameEl, { visibility: "hidden", clipPath: "none" }),
        },
      );
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      const row = (event.target as Element).closest<HTMLElement>("[data-parent]");
      if (row) show(row.dataset.parent);
      if (shown) place();
    };
    // The page can scroll under a mouse that stands still.
    const onScroll = () => {
      if (shown) place();
    };

    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerover", onMove);
    area.addEventListener("pointerleave", hide);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerover", onMove);
      area.removeEventListener("pointerleave", hide);
      window.removeEventListener("scroll", onScroll);
      const parts = [followEl, frameEl, ...[...layers.values()].flatMap((layer) => [layer, ...layer.children])];
      gsap.killTweensOf(parts);
      gsap.set(parts, { clearProps: "all" });
    };
  }, [off]);

  if (off) return null;
  return (
    <div ref={follow} className={styles.follow} aria-hidden="true">
      <div ref={frame} className={styles.frame} data-cube="picture" data-row-picture="">
        {pictures.map(({ no, picture }) => (
          <div key={no} className={styles.layer} data-layer={no}>
            <div className={styles.slide}>{picture}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
