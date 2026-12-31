"use client";

import { useEffect } from "react";
import { lockScroll, unlockScroll } from "@/lib/motion/scroll";

const SCROLL_KEY = "project";
const OPENED_HERE = "workPanel";

/**
 * The address decides which project panel is open: #work-01 opens the dialog with that id.
 * Works on the links and dialogs inside #work, so those stay plain server HTML.
 */
export function PanelControl() {
  useEffect(() => {
    const section = document.getElementById("work");
    if (!section) return;

    const panels = new Map(
      [...section.querySelectorAll<HTMLDialogElement>("dialog[id]")].map((panel) => [`#${panel.id}`, panel]),
    );
    const linkTo = (hash: string) => section.querySelector<HTMLAnchorElement>(`a[href="${hash}"]`);

    /** Makes the dialogs match the address. */
    const sync = (opener = linkTo(location.hash)) => {
      const wanted = panels.get(location.hash);
      for (const panel of panels.values()) if (panel !== wanted) panel.close();
      if (!wanted || wanted.open) return;
      // The browser gives focus back to the element that had it before showModal().
      opener?.focus({ preventScroll: true });
      const page = document.documentElement;
      page.style.setProperty("--scrollbar", `${window.innerWidth - page.clientWidth}px`);
      wanted.showModal();
      lockScroll(SCROLL_KEY);
    };

    let pressed: EventTarget | null = null;
    const onPress = (event: PointerEvent) => {
      pressed = event.target;
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element;
      // The dialog itself is the target only outside of its content. A text selection
      // that ends outside does not count.
      if (target instanceof HTMLDialogElement) {
        if (pressed === target) target.close();
        return;
      }
      if (target.closest("[data-panel-close]")) {
        target.closest("dialog")?.close();
        return;
      }
      const link = target.closest("a");
      if (!link || !panels.has(link.hash) || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState({ [OPENED_HERE]: true }, "", link.hash);
      sync(link);
    };

    /** Escape, the button and a click outside end here. The address must follow. */
    const onClose = (event: Event) => {
      const panel = event.target as HTMLDialogElement;
      if (![...panels.values()].some(({ open }) => open)) unlockScroll(SCROLL_KEY);
      if (panel.open || panels.get(location.hash) !== panel) return;
      if (history.state?.[OPENED_HERE]) history.back();
      else history.replaceState(null, "", location.pathname + location.search);
    };

    const onAddress = () => sync();

    section.addEventListener("pointerdown", onPress);
    section.addEventListener("click", onClick);
    section.addEventListener("close", onClose, true);
    window.addEventListener("popstate", onAddress);
    window.addEventListener("hashchange", onAddress);

    // Direct link: bring the card into view behind the panel, so closing ends at the right place.
    if (panels.has(location.hash)) {
      linkTo(location.hash)?.scrollIntoView({ block: "center", behavior: "instant" });
      sync();
    }

    return () => {
      section.removeEventListener("pointerdown", onPress);
      section.removeEventListener("click", onClick);
      section.removeEventListener("close", onClose, true);
      window.removeEventListener("popstate", onAddress);
      window.removeEventListener("hashchange", onAddress);
      unlockScroll(SCROLL_KEY);
    };
  }, []);

  return null;
}
