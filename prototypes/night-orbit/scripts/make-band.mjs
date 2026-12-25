// Renders the Quick view banner from the prototype's own galaxy, seen from the
// side. Needs "npm run dev" running. Usage: node scripts/make-band.mjs
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";

const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1200 }, deviceScaleFactor: 1 });
await page.emulateMedia({ reducedMotion: "reduce" });
await page.goto("http://127.0.0.1:5199/?tier=0&edge=1");
await page.waitForSelector("#preview:not([hidden])");
await page.addStyleTag({ content: "header, main, #shade { display: none !important; }" });
await page.waitForTimeout(800);
const shot = await page.screenshot({ type: "png" });
await browser.close();
await sharp(shot).extract({ left: 304, top: 472, width: 832, height: 256 }).webp({ quality: 86 })
  .toFile(fileURLToPath(new URL("../public/quick-band.webp", import.meta.url)));
