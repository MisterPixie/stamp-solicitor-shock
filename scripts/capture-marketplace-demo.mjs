import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const MEDIA =
  "/cursor/stores/bc-01a23e46-648f-7b06-9bbf-c44850db07d0/media";
const BASE = process.env.DEMO_BASE_URL || "http://localhost:3000";

await mkdir(MEDIA, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
});
const page = await context.newPage();

async function shot(name, url, prepare) {
  const out = path.join(MEDIA, name);
  await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
  if (prepare) await prepare(page);
  await page.waitForTimeout(400);
  await page.screenshot({ path: out, fullPage: false });
  console.log("wrote", out);
}

// (a) Calculator results CTA — scroll to lead form
await shot(
  "marketplace-demo-calculator-cta.png",
  `${BASE}/`,
  async (p) => {
    const form = p.locator("form.lead-form, .cta-block, .lead-form").first();
    if (await form.count()) {
      await form.scrollIntoViewIfNeeded();
    } else {
      // Fallback: scroll toward bottom results/CTA
      await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.55));
    }
    await p.waitForTimeout(300);
  },
);

// (b) Buyer inbox with sample contact requests
await shot(
  "marketplace-demo-buyer-inbox.png",
  `${BASE}/demo/inbox`,
);

// (c) Partner leads browse + request contact / seats billing
await shot(
  "marketplace-demo-partner-leads.png",
  `${BASE}/demo/partner`,
  async (p) => {
    // Ensure billing section is in frame with the leads table when possible
    await p.evaluate(() => window.scrollTo(0, 0));
  },
);

await browser.close();
console.log("done");
