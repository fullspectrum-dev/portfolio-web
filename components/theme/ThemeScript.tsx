export const THEME_KEY = "theme";

// Runs in <head> before the first paint, so a saved choice does not flash.
const script = `(function(){try{
var mode=localStorage.getItem("${THEME_KEY}");
if(mode==="light"||mode==="dark")document.documentElement.dataset.mode=mode;
}catch(e){}})()`;

export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}
