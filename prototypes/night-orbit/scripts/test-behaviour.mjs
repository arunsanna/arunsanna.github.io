// Drives the running prototype in the installed Chrome (throwaway profile) and
// checks how it behaves. Needs a server: npm run dev, or npm run build && npm run preview.
// Usage: npm run test:behaviour
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { PROJECTS } from "../src/data.ts";

const URL = "http://127.0.0.1:5199/";
const GPU = ["--use-angle=metal"];
const problems = [];
let failed = 0;

async function open({ width = 1440, height = 900, args = GPU, init, hash = "", reduced = false, wait = true, js = true } = {}) {
  const browser = await chromium.launch({ channel: "chrome", headless: true, args });
  const phone = width < 600;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: phone, isMobile: phone, reducedMotion: reduced ? "reduce" : "no-preference", javaScriptEnabled: js });
  const page = await context.newPage();
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  page.on("pageerror", (e) => problems.push(e.message));
  if (init) await page.addInitScript(init);
  await page.goto(`${URL}${hash}`);
  if (wait) await page.waitForFunction(() => window.nightOrbit && document.querySelector("#sky.ready"), null, { timeout: 60000 });
  return { browser, page };
}
const state = (page) => page.evaluate(() => window.nightOrbit());
const settled = (page, level) => page.waitForFunction((l) => { const s = window.nightOrbit(); return s.level === l && !s.flying; }, level, { timeout: 15000 });
const focused = (page) => page.evaluate(() => { const e = document.activeElement; const c = getComputedStyle(e); return { name: e.getAttribute("aria-label") || e.textContent.trim(), id: e.id, outline: c.outlineStyle !== "none" && parseFloat(c.outlineWidth) >= 2 }; });
async function test(name, run) {
  try { const note = await run(); console.log(`ok    ${name}${note ? ` (${note})` : ""}`); }
  catch (error) { failed++; console.log(`FAIL  ${name}\n      ${String(error.message).split("\n").slice(0, 6).join("\n      ")}`); }
}

{
  const { browser, page } = await open();
  await page.waitForSelector("#preview:not([hidden])");
  await test("five labelled stars, each with a preview", async () => {
    assert.equal(await page.locator(".pin").count(), 5);
    for (const [i, p] of PROJECTS.entries()) {
      await page.locator(".pin").nth(i).click({ force: true });
      assert.equal(await page.locator("#preview-name").textContent(), p.name);
      assert.equal(await page.locator("#preview-text").textContent(), p.preview);
    }
  });
  await test("dragging shows near and far stars moving by different amounts", async () => {
    const a = await state(page);
    await page.mouse.move(620, 640); await page.mouse.down(); await page.mouse.move(700, 660, { steps: 8 }); await page.mouse.up();
    const b = await state(page);
    const moved = b.spots.map((s, i) => Math.round(Math.hypot(s.x - a.spots[i].x, s.y - a.spots[i].y)));
    assert.ok(Math.max(...moved) > Math.min(...moved) * 1.3, `moves ${moved}`);
    return `label stars moved ${moved.join(", ")} px`;
  });
  await test("entering a system is one unbroken flight", async () => {
    await page.evaluate(() => { window.track = []; window.kept = true; const go = () => { const s = window.nightOrbit(); window.track.push(s.starDistance); if (window.track.length < 600) requestAnimationFrame(go); }; requestAnimationFrame(go); });
    await page.locator(".pin").first().click({ force: true });
    await page.click("#enter"); await settled(page, "system");
    await page.waitForTimeout(400);
    const track = (await page.evaluate(() => window.kept && window.track)).filter((d) => d < 1e8);
    const worst = Math.max(...track.slice(1).map((d, i) => track[i] / d));
    assert.ok(track.length > 200, `only ${track.length} frames`);
    assert.ok(worst < 1.35, `largest step between frames ${worst.toFixed(2)}x`);
    return `${track.length} frames, distance to the star ${Math.round(track[0])} to ${Math.round(track.at(-1))}, largest step ${worst.toFixed(2)}x`;
  });
  await test("dragging turns the system in 3D", async () => {
    const a = await state(page);
    await page.mouse.move(500, 700); await page.mouse.down(); await page.mouse.move(700, 620, { steps: 8 }); await page.mouse.up();
    const b = await state(page);
    assert.ok(Math.hypot(b.spots[3].x - a.spots[3].x, b.spots[3].y - a.spots[3].y) > 40);
  });
  await browser.close();
}

for (const [index, project] of PROJECTS.entries()) {
  const { browser, page } = await open({ hash: `#/${project.id}` });
  await page.waitForFunction(() => window.nightOrbit().dressed);
  await test(`${project.name}: tilted orbits obey Kepler's third law`, async () => {
    const a = await state(page); await page.waitForTimeout(2500); const b = await state(page);
    const dt = b.time - a.time, cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], size = (v) => Math.hypot(...v);
    const found = a.planets.map((p, i) => { const q = b.planets[i].at, n = cross(p.at, q); return { r: p.orbit, T: (2 * Math.PI * dt) / Math.atan2(size(n), p.at[0] * q[0] + p.at[1] * q[1] + p.at[2] * q[2]), n: n.map((x) => x / size(n)) }; });
    const k = found.map((f) => f.T ** 2 / f.r ** 3), mean = k.reduce((x, y) => x + y) / k.length;
    assert.ok(k.every((x) => Math.abs(x / mean - 1) < 0.25), `T²/r³ ${k.map((x) => (x / mean).toFixed(2))}`);
    for (let i = 1; i < found.length; i++) assert.ok(found[i].T > found[i - 1].T, "outer planet is not slower");
    let least = 180;
    found.forEach((f, i) => found.slice(0, i).forEach((g) => { least = Math.min(least, (Math.acos(Math.min(1, Math.abs(f.n[0] * g.n[0] + f.n[1] * g.n[1] + f.n[2] * g.n[2]))) * 180) / Math.PI); }));
    assert.ok(least > 8, `two orbits only ${least.toFixed(0)} degrees apart`);
    return `turns take ${found.map((f) => `${f.T.toFixed(0)} s`).join(", ")}; planes at least ${least.toFixed(0)}° apart`;
  });
  await test(`${project.name}: every planet opens its panel`, async () => {
    assert.equal(await page.locator(".pin.planet").count(), project.planets.length);
    await page.locator(".pin.planet").first().click({ force: true }); await settled(page, "planet");
    for (const [i, planet] of project.planets.entries()) {
      const text = await page.locator("#planet").innerText();
      for (const part of [planet.name, planet.value, planet.text, ...planet.tags]) assert.ok(text.includes(part), `${planet.id}: no "${part}"`);
      await page.click("#next"); await settled(page, "planet");
      await page.waitForFunction((n) => document.querySelector("#planet-title").textContent === n, project.planets[(i + 1) % project.planets.length].name);
    }
    if (index === 0) {
      await page.click(".shut"); await settled(page, "system");
      await page.click("#to-galaxy"); await settled(page, "galaxy");
    }
  });
  await browser.close();
}

{
  const { browser, page } = await open();
  await page.waitForSelector("#preview:not([hidden])");
  await test("keyboard: stars, planets, panel and Escape", async () => {
    const seen = [];
    for (let i = 0; i < 14; i++) { await page.keyboard.press("Tab"); const f = await focused(page); assert.ok(f.outline, `no focus ring on ${f.name}`); seen.push(f.name); }
    for (const p of PROJECTS) assert.ok(seen.some((s) => s.startsWith(p.name)), `${p.name} not reached`);
    assert.ok(seen.some((s) => s.startsWith("Enter")), "preview not reached");
    await page.locator(".pin").nth(2).focus(); await page.keyboard.press("Enter");
    assert.equal(await page.locator("#preview-name").textContent(), "AgentMesh");
    await page.locator("#enter").focus(); await page.keyboard.press("Enter"); await settled(page, "system");
    await page.waitForSelector(".pin.planet");
    assert.equal((await focused(page)).id, "system-title");
    const names = [];
    for (let i = 0; i < 1 + PROJECTS[2].planets.length; i++) { await page.keyboard.press("Tab"); const f = await focused(page); assert.ok(f.outline, `no focus ring on ${f.name}`); names.push(f.name); }
    for (const p of PROJECTS[2].planets) assert.ok(names.some((n) => n.startsWith(p.value)), `${p.value} not reached`);
    await page.locator(".pin.planet").nth(1).focus(); await page.keyboard.press("Enter"); await settled(page, "planet");
    await page.waitForFunction(() => document.activeElement.id === "planet-title");
    const panel = [];
    for (let i = 0; i < 3; i++) { await page.keyboard.press("Tab"); panel.push((await focused(page)).name); }
    assert.ok(panel[0].startsWith("Close") && panel[2].startsWith("Next planet"), panel.join(" | "));
    await page.keyboard.press("Escape"); await settled(page, "system");
    await page.waitForFunction(() => document.activeElement.classList.contains("pin"));
    assert.ok((await focused(page)).name.startsWith("OPA"), "focus did not return to the planet");
    await page.keyboard.press("Escape"); await settled(page, "galaxy");
    await page.waitForFunction(() => document.activeElement.classList.contains("pin"));
    assert.ok((await focused(page)).name.startsWith("AgentMesh"), "focus did not return to the star");
  });
  await test("Quick view is one click from every view and Escape returns", async () => {
    for (const [hash, level] of [["#/", "galaxy"], ["#/cms-healthcare", "system"], ["#/cms-healthcare/cost", "planet"]]) {
      await page.evaluate((h) => { location.hash = h; }, hash); await settled(page, level);
      await page.click("#toggle"); await page.waitForSelector("#quick:not([hidden])", { timeout: 1000 });
      await page.keyboard.press("Escape"); await page.waitForSelector("#quick", { state: "hidden" });
      assert.equal(await page.evaluate(() => location.hash), hash);
    }
  });
  await test("Quick view holds every fact as plain HTML", async () => {
    const text = (await page.locator("#quick").textContent()).replace(/\s+/g, " ");
    for (const p of PROJECTS) for (const x of p.planets) for (const part of [x.value, x.title, x.text, ...x.tags]) assert.ok(text.includes(part), `${p.id}/${x.id}: "${part}" missing`);
  });
  await test("changing your mind mid-flight carries on smoothly", async () => {
    await page.evaluate(() => { location.hash = "#/"; }); await settled(page, "galaxy");
    await page.evaluate(() => { window.track = []; const go = () => { const s = window.nightOrbit(); window.track.push(s.starDistance); if (window.track.length < 200) requestAnimationFrame(go); }; location.hash = "#/platform-one"; requestAnimationFrame(go); });
    await page.waitForTimeout(1700); await page.keyboard.press("Escape"); await page.waitForTimeout(2200);
    const track = (await page.evaluate(() => window.track)).filter((d) => d < 1e8);
    const worst = Math.max(...track.slice(1).map((d, i) => Math.max(track[i] / d, d / track[i])));
    assert.ok(worst < 1.35, `largest step ${worst.toFixed(2)}x`);
    await settled(page, "galaxy");
  });
  await browser.close();
}

{
  const { browser, page } = await open({ reduced: true });
  await page.waitForSelector("#preview:not([hidden])");
  await test("reduced motion: a short fade and still orbits", async () => {
    const start = Date.now(); await page.click("#fly"); await settled(page, "system"); const took = Date.now() - start;
    assert.ok(took < 900, `${took} ms`);
    const a = await state(page); await page.waitForTimeout(800); const b = await state(page);
    assert.deepEqual(a.planets, b.planets);
    return `${took} ms`;
  });
  await browser.close();
}
{
  const { browser, page } = await open({ wait: false, init: () => { HTMLCanvasElement.prototype.getContext = () => null; } });
  await test("no WebGL: Quick view is shown", async () => {
    await page.waitForSelector("#quick:not([hidden])"); assert.ok(await page.locator("#quick-note").isVisible());
    assert.ok(!(await page.locator("#toggle").isVisible()), "a dead Galaxy view button is shown");
  });
  await browser.close();
}
{
  const { browser, page } = await open();
  await page.waitForSelector("#preview:not([hidden])");
  await test("lost graphics context: Quick view is shown", async () => {
    await page.evaluate(() => document.querySelector("#sky").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext());
    await page.waitForSelector("#quick:not([hidden])", { timeout: 3000 });
  });
  await browser.close();
}
{
  const { browser, page } = await open({ js: false, wait: false });
  await test("words are readable before any script runs", async () => {
    assert.ok(await page.locator(".name").isVisible()); assert.match(await page.locator("body").innerText(), /one-minute version/);
  });
  await browser.close();
}
{
  const { browser, page } = await open({ wait: false, init: () => { window.Worker = class { postMessage() {} terminate() {} }; } });
  await test("no start gate: name and headline show while the 3D loads", async () => {
    assert.ok(await page.locator(".name").isVisible()); assert.ok(await page.locator("#headline").isVisible());
    await page.click("#toggle"); await page.waitForSelector("#quick:not([hidden])", { timeout: 1000 });
  });
  await browser.close();
}
{
  const { browser, page } = await open({ hash: "#/quick", wait: false });
  await test("Quick view keeps its place when the 3D finishes loading", async () => {
    await page.waitForSelector("#quick:not([hidden])");
    await page.evaluate(() => scrollTo(0, 200)); await page.waitForTimeout(200);
    await page.waitForSelector("#sky.ready", { state: "attached" }); await page.waitForTimeout(500);
    assert.equal(await page.evaluate(() => scrollY), 200);
  });
  await browser.close();
}
{
  const { browser, page } = await open({ width: 390, height: 844 });
  await page.waitForSelector("#preview:not([hidden])");
  await test("touch at 390x844", async () => {
    await page.locator(".pin").nth(3).tap(); assert.equal(await page.locator("#preview-name").textContent(), "Allies Refuge");
    await page.tap("#enter"); await settled(page, "system"); await page.waitForFunction(() => window.nightOrbit().spots.length === 4);
    const small = await page.evaluate(() => [...document.querySelectorAll("button, a")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 24).map((e) => e.textContent.trim()));
    assert.deepEqual(small, []);
    const cdp = await page.context().newCDPSession(page), before = await state(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 200, y: 600 }] });
    for (let i = 1; i <= 8; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 200 + i * 10, y: 600 }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    const after = await state(page);
    assert.ok(Math.hypot(after.spots[3].x - before.spots[3].x, after.spots[3].y - before.spots[3].y) > 15, "touch drag did nothing");
    await page.waitForTimeout(1500);
    const hit = (await state(page)).spots.findIndex((s) => s.shown && !s.behind && s.x > 10 && s.x < 380 && s.y > 230 && s.y < 640);
    const spot = (await state(page)).spots[hit]; await page.touchscreen.tap(spot.x, spot.y); await settled(page, "planet");
    const box = await page.locator("#planet").boundingBox(); assert.ok(box.x >= 0 && box.x + box.width <= 390 && box.y + box.height <= 844);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    await page.tap("#to-system"); await settled(page, "system"); await page.tap("#to-galaxy"); await settled(page, "galaxy");
    await page.tap("#toggle"); await page.waitForSelector("#quick:not([hidden])"); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  });
  await browser.close();
}
{
  const { browser, page } = await open({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  await test("a slow device lowers its own quality", async () => {
    const first = await state(page);
    await page.waitForFunction(() => window.nightOrbit().tier >= 2, null, { timeout: 90000 });
    const last = await state(page);
    return `${last.renderer.includes("SwiftShader") ? "software rendering" : last.renderer}: level ${first.tier} to ${last.tier}, pixel ratio ${first.pixelRatio} to ${last.pixelRatio}`;
  });
  await browser.close();
}
await test("no console errors in any run", () => assert.deepEqual(problems, []));
process.exit(failed ? 1 : 0);
