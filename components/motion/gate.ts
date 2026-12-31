import { REDUCED_MOTION } from "@/lib/media";

// The page is painted before React starts. Without this, text would show, go away and come in again.
// A small script in the HTML hides the reveal texts early, with its own style sheet. When React does
// not start in time, the sheet goes away by itself and the text stays.
type GateWindow = Window & { revealGate?: CSSStyleSheet | null };

const LIMIT = 3000; // ms
const RULE = '[data-reveal]:not([data-reveal="picture"]){opacity:0}';

export const GATE_SCRIPT = `(function(w,d){
if(w.matchMedia("${REDUCED_MOTION}").matches||!d.adoptedStyleSheets)return;
var s=new CSSStyleSheet();s.replaceSync('${RULE}');
d.adoptedStyleSheets=[].concat(Array.from(d.adoptedStyleSheets),s);w.revealGate=s;
setTimeout(function(){if(w.revealGate!==s)return;w.revealGate=null;
d.adoptedStyleSheets=Array.from(d.adoptedStyleSheets).filter(function(x){return x!==s})},${LIMIT})
})(window,document)`;

/** true when the time was over before React started, so the visitor sees the text already. */
export const isGateLate = () => (window as GateWindow).revealGate === null;

/** Takes the early style sheet away. */
export function openGate() {
  const view = window as GateWindow;
  const sheet = view.revealGate;
  if (!sheet) return;
  document.adoptedStyleSheets = document.adoptedStyleSheets.filter((other) => other !== sheet);
  view.revealGate = undefined;
}
