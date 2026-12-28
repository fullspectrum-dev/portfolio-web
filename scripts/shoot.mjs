// Screenshot helper. node scripts/shoot.mjs <page, no leading slash, "." for home> <width> <out.png> [css selector] [--reduced] [--nojs] [--full] [--wait=ms]
import { chromium } from "playwright-core";
const [path, width, out, ...rest] = process.argv.slice(2);
const flag = (n) => rest.includes(`--${n}`);
const selector = rest.find((r) => !r.startsWith("--"));
const wait = Number(rest.find((r) => r.startsWith("--wait="))?.slice(7) ?? 3000);
const base = process.env.BASE ?? "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({
  viewport: { width: +width, height: +width < 700 ? 844 : 900 },
  reducedMotion: flag("reduced") ? "reduce" : "no-preference",
  javaScriptEnabled: !flag("nojs"),
});
page.on("console", (m) => m.type() === "error" && console.log("console error:", m.text()));
page.on("pageerror", (e) => console.log("page error:", e.message));
await page.goto(`${base}/${path === "." ? "" : path}`);
if (selector) await page.locator(selector).first().scrollIntoViewIfNeeded();
await page.waitForTimeout(wait);
if (!flag("nojs"))
  console.log("sideways overflow px:", await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
if (selector) await page.locator(selector).first().screenshot({ path: out });
else await page.screenshot({ path: out, fullPage: flag("full") });
await browser.close();
