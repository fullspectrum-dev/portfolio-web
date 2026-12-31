"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { REDUCED_MOTION } from "@/lib/media";
import { gsap } from "@/lib/motion/gsap";
import { CubeMark, drawMark } from "./CubeMark";
import { BOX, radiusOf } from "./geometry";
import { logoBox } from "./logo-box";

const nothing = () => () => {};
const findLogo = () => document.getElementById("menu-logo");

/** Turns the menu logo once on hover and keyboard focus. At rest the page shows the plain picture. */
export function LogoTurn() {
  const logo = useSyncExternalStore(nothing, findLogo, () => null);
  const mark = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const link = logo?.closest("a");
    if (!logo || !link) return;
    let tween: gsap.core.Tween | null = null;

    const rest = () => {
      tween?.kill();
      tween = null;
      delete logo.dataset.turning;
    };

    const turn = () => {
      if (tween || window.matchMedia(REDUCED_MOTION).matches) return;
      const angle = { yaw: 0 };
      const draw = () => drawMark(mark.current!, { size: radiusOf(BOX), yaw: angle.yaw, small: 1 });
      // Exactly on the pixels of the picture, also when the logo stands between two pixels.
      const place = logoBox();
      if (!place) return;
      const box = logo.getBoundingClientRect();
      Object.assign(mark.current!.style, {
        left: `${place.left - box.left}px`,
        top: `${place.top - box.top}px`,
        width: `${place.width}px`,
        height: `${place.height}px`,
      });
      draw();
      logo.dataset.turning = "";
      tween = gsap.to(angle, { yaw: Math.PI * 2, duration: 1.2, ease: "power2.inOut", onUpdate: draw, onComplete: rest });
    };

    const onEnter = (event: PointerEvent) => event.pointerType === "mouse" && turn();
    const onFocus = () => link.matches(":focus-visible") && turn();
    link.addEventListener("pointerenter", onEnter);
    link.addEventListener("focus", onFocus);
    return () => {
      link.removeEventListener("pointerenter", onEnter);
      link.removeEventListener("focus", onFocus);
      rest();
    };
  }, [logo]);

  return logo && createPortal(<CubeMark ref={mark} className="cube-turn" />, logo);
}
