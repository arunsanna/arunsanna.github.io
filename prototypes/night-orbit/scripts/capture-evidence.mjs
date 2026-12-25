// Saves the pictures in evidence/ and measures frame rate, using the installed
// Chrome with a throwaway profile. Needs: npm run build && npm run preview.
// Usage: node scripts/capture-evidence.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { cpus } from "node:os";
import { chromium } from "playwright-core";

const out = fileURLToPath(new URL("../evidence/", import.meta.url));
await mkdir(out, { recursive: true });
const URL_ = "http://127.0.0.1:5199/";
const VIEWS = [["galaxy", "#/"], ["system", "#/platform-one"], ["planet", "#/platform-one/apps"], ["quick-view", "#/quick"]];
const save = (page, name) => page.screenshot({ path: `${out}${name}.jpg`, type: "jpeg", quality: 88, scale: "css" });
const ready = (page) => page.waitForFunction(() => window.nightOrbit && document.querySelector("#sky.ready") && window.nightOrbit().dressed && !window.nightOrbit().flying, null, { timeout: 60000 });

/** Times real animation frames for five seconds. */
const measure = (page) => page.evaluate(() => new Promise((done) => {
  const times = []; const go = (t) => { times.push(t); if (t - times[0] < 5000) requestAnimationFrame(go); else {
    const gaps = times.slice(1).map((x, i) => x - times[i]).sort((a, b) => a - b), s = window.nightOrbit();
    done({ fps: +(1000 * gaps.length / (times.at(-1) - times[0])).toFixed(1), slowest1pct: +gaps[Math.floor(gaps.length * 0.99)].toFixed(1), tier: s.tier, pixelRatio: s.pixelRatio, gpu: s.renderer });
  } }; requestAnimationFrame(go);
}));

const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal"] });
for (const [tag, width, height] of [["1440x900", 1440, 900], ["390x844", 390, 844]]) {
  const phone = width < 600;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone });
  for (const [name, hash] of VIEWS) {
    const page = await context.newPage();
    await page.goto(URL_ + hash);
    if (name === "quick-view") await page.waitForSelector("#quick:not([hidden])"); else await ready(page);
    await page.waitForTimeout(1500);
    await save(page, `${name}-${tag}`);
    if (!phone && name === "system") for (const s of [0, 3, 6, 9]) { if (s) await page.waitForTimeout(3000); await save(page, `motion-system-${s}s`); }
    if (!phone && name === "galaxy") {
      for (const s of [0, 6, 12]) { if (s) await page.waitForTimeout(6000); await save(page, `motion-galaxy-${s}s`); }
      await page.screenshot({ path: `${out}stars-at-pixel-ratio-2.jpg`, type: "jpeg", quality: 92, clip: { x: 640, y: 480, width: 560, height: 260 } });
      await page.click("#fly");
      for (const n of [1, 2, 3, 4, 5]) { await page.waitForTimeout(750); await save(page, `flight-${n}`); }
    }
    await page.close();
  }
  await context.close();
}
await browser.close();

const results = { machine: `${cpus()[0].model}`, method: "requestAnimationFrame gaps over 5 s, installed Chrome, headless, Metal, production build", runs: {} };
for (const [mode, args] of [["screen rate (capped at 60)", []], ["no cap", ["--disable-frame-rate-limit", "--disable-gpu-vsync"]]]) {
  const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", ...args] });
  results.chrome = b.version();
  for (const [tag, width, height] of [["1440x900", 1440, 900], ["390x844", 390, 844]]) {
    const context = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: width < 600, hasTouch: width < 600 });
    for (const [name, hash] of VIEWS.slice(0, 3)) {
      const page = await context.newPage(); await page.goto(URL_ + hash); await ready(page); await page.waitForTimeout(1500);
      results.runs[`${name} ${tag}, ${mode}`] = await measure(page); await page.close();
    }
    if (width > 600) { const page = await context.newPage(); await page.goto(URL_); await ready(page); await page.waitForTimeout(1500); await page.click("#fly"); results.runs[`flight ${tag}, ${mode}`] = await measure(page); await page.close(); }
    await context.close();
  }
  await b.close();
}
await writeFile(`${out}frame-rate.json`, JSON.stringify(results, null, 2) + "\n");
for (const [k, v] of Object.entries(results.runs)) console.log(k.padEnd(48), v.fps, "fps, 99% of frames within", v.slowest1pct, "ms, quality level", v.tier);
