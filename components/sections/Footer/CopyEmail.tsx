"use client";

import { useEffect, useRef, useState } from "react";
import { contact } from "@/content/site";

type State = "idle" | "copied" | "failed";

const MESSAGE: Record<State, string> = {
  idle: "",
  copied: "Email address copied",
  failed: "Copy did not work. Please select the email address by hand.",
};

export function CopyEmail() {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    let result: State = "copied";
    try {
      await navigator.clipboard.writeText(contact.email);
    } catch {
      result = "failed";
    }
    clearTimeout(timer.current);
    setState(result);
    timer.current = setTimeout(() => setState("idle"), 2500);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        data-cube="button"
        className="label tap min-w-[5.5rem] cursor-pointer border border-current px-3 py-1.5 text-center"
      >
        {state === "copied" ? "Copied" : state === "failed" ? "No copy" : "Copy"}
        <span className="sr-only"> email address</span>
      </button>
      <span role="status" className="sr-only">
        {MESSAGE[state]}
      </span>
    </>
  );
}
