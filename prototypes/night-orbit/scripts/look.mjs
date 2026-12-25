// Opens the running prototype in the installed Chrome (throwaway profile, no
// debugging port) and saves pictures. Usage: node scripts/look.mjs <out-dir> <shots...>
// A shot is name:hash:width x height[:wait seconds], for example home:/:1440x900
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const [out, ...shots] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const seen = new Set();
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
for (const shot of shots) {
  const [name, hash, size, wait = "2"] = shot.split(":");
  const [width, height] = size.split("x").map(Number);
  const phone = width < 600;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: phone, isMobile: phone });
  const page = await context.newPage();
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) (seen.has(m.text()) || (seen.add(m.text()), console.log(name, m.type(), m.text().slice(0, 1500)))); });
  page.on("pageerror", (e) => console.log(name, "pageerror", e.message));
  await page.goto(`http://127.0.0.1:5199/${process.env.QUERY ?? ""}#${hash}`);
  await page.waitForFunction(() => window.nightOrbit && (!window.nightOrbit() || window.nightOrbit().dressed), null, { timeout: 30000 }).catch(() => console.log(name, "not ready"));
  await page.waitForTimeout(Number(wait) * 1000);
  await page.screenshot({ path: `${out}/${name}.jpg`, type: "jpeg", quality: 88, scale: "css" }); // never above 1600 px or 3 MB
  console.log(name, JSON.stringify(await page.evaluate(() => { const s = window.nightOrbit?.(); return s && { fps: Math.round(s.fps), tier: s.tier, ratio: s.pixelRatio, gpu: s.renderer }; })));
  await context.close();
}
await browser.close();
