// Screenshots of the running site, with a check for errors and sideways overflow.
//
//   node scripts/shoot.mjs --out DIR [options]
//
//   --out DIR          folder for the pictures (default: <temp folder>/portfolio-shots)
//   --url URL          default http://localhost:3217
//   --widths LIST      default 1440,768,375. Under 768 the browser acts as a touch phone.
//   --selector CSS     one element only, for example "#work"
//   --full             the whole page. Without --full or --selector: the first screen.
//   --reduced          reduced motion on
//   --nojs             JavaScript off
//   --wait MS          pause after scrolling, for long reveals (default 1500)
//
// It scrolls through the whole page first, so scroll reveals run.
// Exit code 1 when a page has console errors, missing files or sideways overflow.

import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launchBrowser } from "./browser.mjs";

const { values: options } = parseArgs({
  options: {
    url: { type: "string", default: "http://localhost:3217" },
    widths: { type: "string", default: "1440,768,375" },
    out: { type: "string", default: join(tmpdir(), "portfolio-shots") },
    selector: { type: "string" },
    full: { type: "boolean", default: false },
    reduced: { type: "boolean", default: false },
    nojs: { type: "boolean", default: false },
    wait: { type: "string", default: "1500" },
  },
});

const heightFor = (width) => (width < 768 ? 812 : width < 992 ? 1024 : width < 1920 ? 900 : 1080);

async function scrollThrough(page) {
  const pageHeight = () => page.evaluate(() => document.documentElement.scrollHeight);
  const step = page.viewportSize().height * 0.6;
  // The height is read again each time: pinned sections can make the page longer.
  for (let y = 0; y < (await pageHeight()); y += step) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(150);
  }
}

/** The page's own width against the window, and the elements that stick out. */
function findOverflow(width) {
  const pageWidth = document.documentElement.scrollWidth;
  if (pageWidth <= width) return null;
  const wide = [...document.body.querySelectorAll("*")]
    .filter((element) => element.getBoundingClientRect().right > width + 1)
    .slice(0, 5)
    .map((element) => `${element.tagName.toLowerCase()}.${element.getAttribute("class") ?? ""}`.slice(0, 80));
  return `page is ${pageWidth}px wide in a ${width}px window: ${wide.join(" | ")}`;
}

await mkdir(options.out, { recursive: true });
const browser = await launchBrowser();

try {
  for (const width of options.widths.split(",").map(Number)) {
    const phone = width < 768;
    const context = await browser.newContext({
      viewport: { width, height: heightFor(width) },
      isMobile: phone,
      hasTouch: phone,
      javaScriptEnabled: !options.nojs,
      reducedMotion: options.reduced ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    const problems = new Set();
    page.on("console", (message) => message.type() === "error" && problems.add(`console: ${message.text()}`));
    page.on("pageerror", (error) => problems.add(`error: ${error.message}`));
    page.on("response", (response) => response.status() >= 400 && problems.add(`${response.status()}: ${response.url()}`));

    await page.goto(options.url, { waitUntil: "load" });
    await scrollThrough(page);

    const overflow = await page.evaluate(findOverflow, width);
    if (overflow) problems.add(`overflow: ${overflow}`);

    const part = options.selector ? options.selector.replace(/[^\w-]+/g, "") || "part" : options.full ? "full" : "top";
    const mode = `${options.reduced ? "-reduced" : ""}${options.nojs ? "-nojs" : ""}`;
    const path = join(options.out, `${part}-${width}${mode}.png`);

    if (options.selector) {
      const target = page.locator(options.selector).first();
      await target.scrollIntoViewIfNeeded();
      await page.waitForTimeout(Number(options.wait));
      await target.screenshot({ path });
    } else {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(Number(options.wait));
      await page.screenshot({ path, fullPage: options.full });
    }

    console.log(`${width}px  ${path}`);
    for (const problem of problems) console.log(`  PROBLEM ${problem}`);
    if (problems.size) process.exitCode = 1;
    await context.close();
  }
} finally {
  await browser.close();
}
