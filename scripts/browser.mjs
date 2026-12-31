import { chromium } from "playwright-core";

/** Opens the installed Chrome, or Edge when there is no Chrome. */
export async function launchBrowser() {
  try {
    return await chromium.launch({ channel: "chrome" });
  } catch {
    return chromium.launch({ channel: "msedge" });
  }
}
