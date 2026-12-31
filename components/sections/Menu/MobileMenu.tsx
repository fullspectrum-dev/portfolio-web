"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { hero, nav, site } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { emailLink, whatsappLink } from "@/lib/links";
import { REDUCED_MOTION } from "@/lib/media";
import { focusAnchor, scrollToAnchor } from "@/lib/motion/anchors";
import { gsap } from "@/lib/motion/gsap";
import { lockScroll, unlockScroll } from "@/lib/motion/scroll";
import { LocalTime } from "../Hero/LocalTime";
import { StatusDot } from "./StatusDot";

const SCROLL_KEY = "menu";
const CLOSED = "inset(0 0 100% 0)";
const OPEN = "inset(0 0 0% 0)";

/** lockScroll() stops the smooth scroll. The rule on the page is for browsers that scroll by themselves. */
const setScrollLock = (locked: boolean) => {
  document.documentElement.style.overflow = locked ? "hidden" : "";
  if (locked) lockScroll(SCROLL_KEY);
  else unlockScroll(SCROLL_KEY);
};

const partsOf = (panel: HTMLElement) => ({
  items: [...panel.querySelectorAll<HTMLElement>("[data-menu-item]")],
  line: panel.querySelector<HTMLElement>("[data-menu-line]"),
});

/** Takes the styles of the motion away. */
function clean(panel: HTMLElement) {
  const { items, line } = partsOf(panel);
  const parts = line ? [panel, ...items, line] : [panel, ...items];
  gsap.set(parts, { clearProps: "clipPath,opacity,transform,filter" });
}

/** The menu link of the section in the middle of the window. */
function currentSection(): string {
  const middle = window.innerHeight / 2;
  const current = nav.find(({ href }) => {
    const box = document.querySelector(href)?.getBoundingClientRect();
    return box && box.top <= middle && box.bottom > middle;
  });
  return current?.href ?? "";
}

/**
 * `[Menu]` and the full panel. A modal <dialog> makes the page behind it inert,
 * closes on Escape and gives the focus back to the button.
 */
export function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const motion = useRef<gsap.core.Timeline>(null);
  const closing = useRef(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    // The panel has no use once the full bar is there.
    const desktop = window.matchMedia("(min-width: 992px)");
    const close = () => desktop.matches && dialog.current?.close();
    desktop.addEventListener("change", close);
    return () => {
      desktop.removeEventListener("change", close);
      motion.current?.kill();
      setScrollLock(false);
    };
  }, []);

  function show() {
    const panel = dialog.current;
    if (!panel || panel.open) return;
    // Now, because the motion below needs the line of the current link.
    flushSync(() => {
      setCurrent(currentSection());
      setOpen(true);
    });
    setScrollLock(true);
    panel.showModal();
    if (window.matchMedia(REDUCED_MOTION).matches) return;

    const { items, line } = partsOf(panel);
    const timeline = gsap
      .timeline({ onComplete: () => clean(panel) })
      .fromTo(panel, { clipPath: CLOSED }, { clipPath: OPEN, duration: 0.7, ease: "expo.out" }, 0)
      .fromTo(
        items,
        { opacity: 0, y: 16, filter: "blur(12px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power3.out", stagger: 0.06 },
        0.15,
      );
    if (line) timeline.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "expo.out" }, 0.6);
    motion.current = timeline;
  }

  /** The browser closes the dialog at once, so the motion comes first. */
  function hide(afterClose?: () => void) {
    const panel = dialog.current;
    if (!panel?.open || closing.current) return;
    const end = () => {
      panel.close();
      afterClose?.();
    };
    if (window.matchMedia(REDUCED_MOTION).matches) return end();
    closing.current = true;
    setScrollLock(false);
    motion.current?.kill();
    motion.current = gsap
      .timeline({ onComplete: end })
      .to(panel, { clipPath: CLOSED, duration: 0.45, ease: "power3.out", startAt: { clipPath: OPEN } });
  }

  /** Every way of closing ends here. */
  function onClosed() {
    const panel = dialog.current;
    motion.current?.kill();
    if (panel) clean(panel);
    closing.current = false;
    setScrollLock(false);
    setOpen(false);
  }

  /** The page jumps behind the panel, then the panel goes away. The keyboard follows last. */
  function follow(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (closing.current) return;
    setScrollLock(false);
    scrollToAnchor(href, 0);
    hide(() => focusAnchor(href));
  }

  // Without this, Tab leaves the panel for the browser's own buttons.
  function keepFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const items = event.currentTarget.querySelectorAll<HTMLElement>("a, button");
    const edge = event.shiftKey ? items[0] : items[items.length - 1];
    if (document.activeElement !== edge) return;
    event.preventDefault();
    (event.shiftKey ? items[items.length - 1] : items[0]).focus();
  }

  return (
    <div className="lg:hidden [@media(scripting:none)]:hidden">
      <button
        type="button"
        className="label tap flex cursor-pointer items-center gap-3"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="menu-panel"
        onClick={show}
      >
        [Menu]
        <span className="flex w-6 flex-col gap-1.5" aria-hidden="true">
          <span className="h-px bg-current" />
          <span className="h-px bg-current" />
        </span>
      </button>

      <dialog
        ref={dialog}
        id="menu-panel"
        aria-label="Menu"
        data-theme="dark"
        data-lenis-prevent=""
        className="page-x fixed inset-0 h-dvh max-h-none w-full max-w-none flex-col justify-between gap-10 overflow-y-auto overscroll-contain py-6 open:flex backdrop:bg-transparent"
        onKeyDown={keepFocus}
        onCancel={(event) => {
          event.preventDefault();
          hide();
        }}
        onClose={onClosed}
      >
        <div className="label flex min-h-[1.875rem] items-center justify-between" data-menu-item="">
          <p className="flex items-center gap-3">
            <StatusDot />
            {site.status}
          </p>
          <button type="button" className="label tap cursor-pointer" onClick={() => hide()}>
            [Close]
          </button>
        </div>

        <nav aria-label="Main">
          <ul className="normal-case divide-y divide-line border-y border-line">
            {nav.map((item) => (
              <li key={item.href} data-menu-item="">
                <a
                  href={item.href}
                  className="h1 block py-4"
                  aria-current={item.href === current ? "true" : undefined}
                  onClick={(event) => follow(event, item.href)}
                >
                  {item.href === current ? (
                    <span className="accent-word relative inline-block text-orange">
                      {item.label}
                      <span
                        className="absolute inset-x-0 -bottom-0.5 h-px origin-left bg-orange"
                        aria-hidden="true"
                        data-menu-line=""
                      />
                    </span>
                  ) : (
                    item.label
                  )}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-5" data-menu-item="">
          <Button href={whatsappLink() ?? emailLink()}>{hero.primary}</Button>
          <LocalTime className="label text-fg-muted" />
        </div>
      </dialog>
    </div>
  );
}
