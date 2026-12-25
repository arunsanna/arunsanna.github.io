import { PROJECTS } from "./data";
import { icon, tags } from "./html";
import type { Place, View } from "./view";
import type { Galaxy } from "./galaxy";
import type { StarSystem } from "./system";

export const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;

export interface Actions { select(system: number): void; go(place: Place): void; back(): void; hover(planet: number): void }
interface Spot { x: number; y: number; r: number; shown: boolean; behind: boolean }

/** Everything drawn in HTML over the scene: labels, preview, panels. */
export class Interface {
  selected = 0;
  spots: Spot[] = [];
  private pins: HTMLButtonElement[] = [];
  private sizes: { w: number; h: number }[] = [];
  private sides: number[] = [];
  private shownFor = "";

  constructor(private actions: Actions) {
    $("to-galaxy").onclick = $("to-system").onclick = () => actions.back();
  }

  /** Shows the words for a place. With travelling, only the words that belong to the trip. */
  show(place: Place, arrived: boolean): void {
    const { level, system, planet } = place;
    document.body.dataset.level = level;
    $("home").hidden = $("home-stats").hidden = level !== "galaxy";
    $("system").hidden = level !== "system";
    $("planet").hidden = $("to-system").hidden = level !== "planet";
    if (level !== "galaxy" || !arrived) $("preview").hidden = true;
    if (level !== "galaxy") {
      const project = PROJECTS[system]!;
      $("system-title").textContent = project.name;
      $("system-blurb").textContent = project.blurb;
      $("built-with").textContent = project.builtWith;
      $<HTMLAnchorElement>("case-study").href = project.story;
      $("to-system").querySelector("span")!.textContent = `${project.name} system`;
    }
    if (level === "planet") this.fillPlanet(system, planet);
    if (!arrived) { this.clearPins(); return; }
    if (level === "planet") this.clearPins(); else this.makePins(level, system);
    if (level === "galaxy") this.select(this.selected);
  }

  private clearPins(): void { $("pins").replaceChildren(); this.pins = []; this.spots = []; this.shownFor = ""; }

  private makePins(level: "galaxy" | "system", system: number): void {
    const key = `${level}${system}`;
    if (key === this.shownFor) return;
    this.clearPins(); this.shownFor = key;
    const holder = $("pins");
    holder.setAttribute("aria-label", level === "galaxy" ? "Project stars" : `Planets of ${PROJECTS[system]!.name}`);
    const items = level === "galaxy"
      ? PROJECTS.map((p) => ({ title: p.name, sub: p.kind, label: `${p.name}, ${p.kind}. Show preview` }))
      : PROJECTS[system]!.planets.map((p) => ({ title: p.value, sub: p.label, label: `${p.value} ${p.label}. Open this planet` }));
    this.pins = items.map((item, i) => {
      const pin = document.createElement("button");
      pin.type = "button"; pin.className = level === "galaxy" ? "pin" : "pin planet";
      pin.setAttribute("aria-label", item.label);
      pin.innerHTML = `${level === "galaxy" ? "<i></i>" : ""}<span><strong>${item.title}</strong>${item.sub}</span>`;
      if (level === "galaxy") {
        pin.onclick = () => this.actions.select(i);
        pin.ondblclick = () => this.actions.go({ level: "system", system: i, planet: -1 });
      } else {
        pin.onclick = () => this.actions.go({ level: "planet", system, planet: i });
        pin.onmouseenter = pin.onfocus = () => this.actions.hover(i);
        pin.onmouseleave = pin.onblur = () => this.actions.hover(-1);
      }
      holder.append(pin);
      return pin;
    });
    this.measure();
  }

  measure(): void {
    this.sizes = this.pins.map((p) => ({ w: p.offsetWidth, h: p.offsetHeight }));
    this.sides = this.pins.map(() => 0);
  }

  select(system: number): void {
    this.selected = system;
    const project = PROJECTS[system]!;
    this.pins.forEach((pin, i) => pin.setAttribute("aria-pressed", String(i === system)));
    $("preview").hidden = false;
    if ($("preview-name").textContent === project.name) return;
    $("preview-name").textContent = project.name;
    $("preview-text").textContent = project.preview;
    $("preview-count").textContent = `${project.planets.length} planets to explore`;
  }

  private fillPlanet(system: number, index: number): void {
    const project = PROJECTS[system]!, planet = project.planets[index]!, count = project.planets.length;
    const following = project.planets[(index + 1) % count]!;
    const panel = $("planet");
    panel.innerHTML = `<header><div><h2 id="planet-title" tabindex="-1">${planet.name}</h2><p>${project.name}, ${project.kind}</p></div>
      <button type="button" class="shut" aria-label="Close, back to ${project.name}">${icon("close")}</button></header>
      <p class="figure">${planet.value}</p><p class="line">${planet.title}</p><p class="body">${planet.text}</p>${tags(planet.tags)}
      <div class="actions"><a class="button gold" href="${project.story}">Read the full story ${icon("right")}</a>
      <button type="button" class="button" id="next" aria-label="Next planet: ${following.name}">Next planet ${icon("orbit")}</button></div>`;
    panel.style.animation = "none"; void panel.offsetWidth; panel.style.animation = "";
    panel.querySelector<HTMLButtonElement>(".shut")!.onclick = () => this.actions.back();
    $("next").onclick = () => this.actions.go({ level: "planet", system, planet: (index + 1) % count });
  }

  /** Moves labels with their stars and planets. */
  track(view: View, galaxy: Galaxy, system: StarSystem | undefined, width: number, height: number): void {
    if (!this.pins.length) return;
    const phone = width < 760, home = view.place.level === "galaxy";
    if (home) this.spots = PROJECTS.map((_, i) => {
      const p = view.screen(galaxy.starPosition(i), "galaxy");
      return { x: p.x, y: p.y, r: 16, shown: p.z > 0, behind: false };
    });
    else if (system) {
      const star = view.screen(ORIGIN.set(0, 0, 0), "system"), size = view.pixels(PROJECTS[system.index]!.star.size, star.z);
      this.spots = system.bodies.map((body) => {
        const p = view.screen(body.holder.position, "system");
        const hidden = p.z > star.z && Math.hypot(p.x - star.x, p.y - star.y) < size;
        return { x: p.x, y: p.y, r: view.pixels(body.data.size, p.z) * (body.data.look === "saturn" ? 1.75 : 1), shown: p.z > 0, behind: hidden };
      });
    } else return;
    const bodies = this.spots.map((s) => ({ x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 }));
    if (!home && system) {
      const star = view.screen(ORIGIN, "system"), r = view.pixels(PROJECTS[system.index]!.star.size, star.z) * 0.8;
      bodies.push({ x: star.x - r, y: star.y - r, w: r * 2, h: r * 2 });
    }
    if (home) {
      const core = view.screen(ORIGIN.set(0, 0, 0), "galaxy"), r = phone ? 26 : 60;
      bodies.push({ x: core.x - r, y: core.y - r, w: r * 2, h: r * 2 });
    }
    const taken: { x: number; y: number; w: number; h: number }[] = home ? [] : [phone ? { x: 0, y: 0, w: width, h: 214 } : { x: 0, y: 100, w: 380, h: 240 }, phone ? { x: 0, y: height - 190, w: width, h: 190 } : { x: 0, y: height - 270, w: 380, h: 270 }];
    // Labels keep out of the words: beside them on a wide screen, between them on a phone.
    const top = !home && phone ? 218 : 82, left = !home && !phone ? 392 : 8;
    const bottom = height - (home ? (phone ? 190 : 150) : phone ? 214 : 16);
    this.pins.forEach((pin, i) => {
      const spot = this.spots[i]!, { w, h } = this.sizes[i]!;
      // A planet that swings out of view keeps its label at the nearest edge.
      const off = !spot.shown || (home && (spot.x < 0 || spot.x > width || spot.y < 60 || spot.y > height));
      pin.toggleAttribute("data-away", off);
      pin.classList.toggle("behind", spot.behind);
      if (off) return;
      // Offer both sides, then above and below; keep the last side unless it is worse.
      const gap = home ? -(phone ? 22 : 16) : spot.r + 10;
      const offers = [
        { x: spot.x + gap, y: spot.y - h / 2 }, { x: spot.x - gap - w, y: spot.y - h / 2 },
        ...(home ? [] : [{ x: spot.x - w / 2, y: spot.y + spot.r + 8 }, { x: spot.x - w / 2, y: spot.y - spot.r - 8 - h }]),
      ];
      let best = 0, low = Infinity;
      offers.forEach((o, k) => {
        const out = Math.max(0, left - o.x) + Math.max(0, o.x + w + 8 - width) + Math.max(0, top - o.y) + Math.max(0, o.y + h - bottom);
        const hit = [...taken, ...bodies].reduce((sum, t) => sum + overlap(o.x, o.y, w, h, t), 0);
        const cost = out * 40 + hit + k * 30 - (k === this.sides[i] ? 400 : 0);
        if (cost < low) { low = cost; best = k; }
      });
      this.sides[i] = best;
      const x = clamp(offers[best]!.x, left, width - w - 8), y = clamp(offers[best]!.y, top, bottom - h);
      taken.push({ x: x - 6, y: y - 6, w: w + 12, h: h + 12 });
      pin.classList.toggle("flip", home && best === 1);
      pin.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
    if (home && !phone) this.placePreview(width, height, taken);
  }

  /** Puts the preview beside its star, clear of the other labels. */
  private placePreview(width: number, height: number, taken: { x: number; y: number; w: number; h: number }[]): void {
    const box = $("preview"), spot = this.spots[this.selected]!, own = taken[this.selected];
    if (!own) return;
    const w = 280, h = box.offsetHeight || 170;
    const offers = [[own.x + own.w - w + 10, own.y + own.h + 6], [own.x + 40, own.y + own.h + 6], [own.x + 40, own.y - h - 6], [own.x + own.w - w, own.y - h - 6], [own.x + own.w + 8, spot.y - h / 2], [own.x - w - 8, spot.y - h / 2]];
    let best = offers[0]!, low = Infinity;
    offers.forEach((o, k) => {
      const x = clamp(o[0]!, 540, width - w - 32), y = clamp(o[1]!, 92, height - h - 160);
      // The galaxy's bright core sits at (cx, cy); keep it in sight.
      let cost = overlap(x, y, w, h, { x: width * 0.635 - 90, y: height * 0.49 - 90, w: 180, h: 180 }) * 0.4 + (Math.abs(x - o[0]!) + Math.abs(y - o[1]!)) * 20 + k * 50 - (k === this.side ? 600 : 0);
      taken.forEach((t) => { cost += overlap(x, y, w, h, t) * 2; });
      if (cost < low) { low = cost; best = [x, y, k]; }
    });
    this.side = best[2] ?? 0;
    box.style.transform = `translate(${best[0]!.toFixed(1)}px, ${best[1]!.toFixed(1)}px)`;
  }
  private side = 0;

  focusPin(index: number): void { this.pins[index]?.focus({ preventScroll: true }); }
}

import { Vector3 } from "three";
const ORIGIN = new Vector3();
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
function overlap(x: number, y: number, w: number, h: number, t: { x: number; y: number; w: number; h: number }): number {
  return Math.max(0, Math.min(x + w, t.x + t.w) - Math.max(x, t.x)) * Math.max(0, Math.min(y + h, t.y + t.h) - Math.max(y, t.y));
}