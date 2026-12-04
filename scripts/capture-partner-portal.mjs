import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const base = process.env.DEMO_BASE || "http://127.0.0.1:3010";
const outDir =
  process.env.SHOT_DIR ||
  "/cursor/stores/bc-01a23e46-648f-7b06-9bbf-c44850db07d0/media";

const shots = [
  { path: "/demo/partner", file: "partner-leads-cleaned.png" },
  { path: "/demo/partner/billing", file: "partner-billing-members.png" },
];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
});

for (const shot of shots) {
  const url = `${base}${shot.path}`;
  console.log("capturing", url);
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  const dest = path.join(outDir, shot.file);
  await page.screenshot({ path: dest, fullPage: true });
  console.log("wrote", dest);
}

await browser.close();
console.log("done");
