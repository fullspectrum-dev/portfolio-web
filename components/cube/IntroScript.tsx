"use client";

import { LIGHT_MODE, REDUCED_MOTION } from "@/lib/media";
import { INTRO_KEY } from "@/lib/motion/intro";
import { START_MARK, TIMES } from "./timing";

// Runs in <head> before the first paint, so the page never shows before the loader.
// `data-intro` on <html> is the only switch: without it there is no cover (see cube.css).
// A link straight to a project opens its panel at once, so it gets no loader.
const script = `(function(){try{
var root=document.documentElement;
if(sessionStorage.getItem("${INTRO_KEY}")||matchMedia("${REDUCED_MOTION}").matches)return;
sessionStorage.setItem("${INTRO_KEY}","1");
if(/^#work-/.test(location.hash))return;
performance.mark("${START_MARK}");
root.dataset.intro="wait";
setTimeout(function(){delete root.dataset.intro},matchMedia("${LIGHT_MODE}").matches?${TIMES.lightEnd}:${TIMES.end});
}catch(e){}})()`;

export function IntroScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}
