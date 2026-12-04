import { chromium } from "playwright";
import { mkdir, copyFile } from "node:fs/promises";
import path from "node:path";

const MEDIA =
  "/cursor/stores/bc-01a23e46-648f-7b06-9bbf-c44850db07d0/media";
const REPO_MEDIA = path.join(process.cwd(), "media");
const BASE = process.env.DEMO_BASE_URL || "http://127.0.0.1:3000";
const NAME = "gdpr-data-rights.png";

await mkdir(MEDIA, { recursive: true });
await mkdir(REPO_MEDIA, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
});
const page = await context.newPage();
await page.goto(`${BASE}/demo/account/data`, {
  waitUntil: "networkidle",
  timeout: 60_000,
});
await page.waitForSelector("h1", { timeout: 15_000 });
await page.waitForTimeout(400);
const out = path.join(MEDIA, NAME);
await page.screenshot({ path: out, fullPage: false });
await copyFile(out, path.join(REPO_MEDIA, NAME));
console.log("wrote", out);
await browser.close();
