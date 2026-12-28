import { useSyncExternalStore } from "react";
import type { Audience } from "@/content/home";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

function read(): Audience {
  return new URLSearchParams(window.location.search).get("for") === "startup" ? "startup" : "local";
}

/**
 * Which door is chosen. The URL (?for=local or ?for=startup) is the only place it is stored.
 * null in the HTML and before React is ready: show the words for both audiences then.
 * With no ?for in the URL the answer is "local", and the URL stays as it is.
 */
export const useAudience = () => useSyncExternalStore<Audience | null>(subscribe, read, () => null);

export function chooseAudience(audience: Audience) {
  const url = new URL(window.location.href);
  if (url.searchParams.get("for") === audience) return;
  url.searchParams.set("for", audience);
  // Next.js keeps its router in step with this call.
  window.history.replaceState(null, "", url);
  listeners.forEach((listener) => listener());
}
