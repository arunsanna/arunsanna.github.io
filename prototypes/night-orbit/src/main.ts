import * as THREE from "three";
import { PROJECTS } from "./data";
import { Galaxy } from "./galaxy";
import { QualityGuard } from "./quality";
import { orbitAt, StarSystem } from "./system";
import { TextureStore } from "./textures";
import { $, Interface } from "./ui";
import { View, type Place } from "./view";

const HOME: Place = { level: "galaxy", system: -1, planet: -1 };
const FLIGHT = { "galaxy>system": 5.2, "system>galaxy": 4.2, "system>planet": 2.4, "planet>system": 1.9, "planet>planet": 2.6, "planet>galaxy": 4.4 } as Record<string, number>;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const canvas = $<HTMLCanvasElement>("sky");

const ui = new Interface({ select: (i) => ui.select(i), go: (place) => { location.hash = toHash(place); }, back: goBack, hover: (i) => { if (current) current.hot = i; } });
let place: Place = HOME;
let quick = false;
let ticket = 0;
let arriving = false;
let time = 40, pace = 1;
let current: StarSystem | undefined;
let world: Scene3D | undefined;

function toHash(p: Place): string {
  if (p.level === "galaxy") return "#/";
  const project = PROJECTS[p.system]!;
  return p.level === "system" ? `#/${project.id}` : `#/${project.id}/${project.planets[p.planet]!.id}`;
}
function fromHash(): Place | "quick" {
  const [, first, second] = location.hash.split("/");
  if (first === "quick") return "quick";
  const system = PROJECTS.findIndex((p) => p.id === first);
  if (system < 0) return HOME;
  const planet = PROJECTS[system]!.planets.findIndex((p) => p.id === second);
  return { level: planet < 0 ? "system" : "planet", system, planet };
}
function goBack(): void {
  if (quick) { if (world) location.hash = toHash(place); return; }
  if (place.level === "planet") location.hash = toHash({ level: "system", system: place.system, planet: -1 });
  else if (place.level === "system") location.hash = "#/";
}

class Scene3D {
  readonly renderer: THREE.WebGLRenderer;
  readonly galaxy: Galaxy;
  readonly view: View;
  readonly guard: QualityGuard;
  readonly systems = new Map<number, StarSystem>();
  private textures: TextureStore;
  private width = 1; private height = 1; private ratio = 1;
  private last = 0;
  held = false;

  constructor() {
    const phone = Math.min(innerWidth, innerHeight) < 600;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.autoClear = false;
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // shaders write display colour
    this.renderer.setClearColor(new THREE.Color().setRGB(3 / 255, 4 / 255, 10 / 255, THREE.LinearSRGBColorSpace), 1);
    const tier = new URLSearchParams(location.search).get("tier");
    this.guard = new QualityGuard(phone, tier === null ? null : Number(tier));
    this.textures = new TextureStore(this.renderer, phone);
    this.galaxy = new Galaxy(this.renderer);
    this.view = new View({ star: (i) => this.galaxy.starPosition(i), planet: (s, p) => orbitAt(PROJECTS[s]!.planets[p]!, time) });
    this.resize();
    if (new URLSearchParams(location.search).has("edge")) this.view.sideOn(); // scripts/make-band.mjs
    addEventListener("resize", () => this.resize());
    canvas.addEventListener("webglcontextlost", (event) => { event.preventDefault(); fallBack("The 3D view stopped, so here is everything as a plain page."); });
  }

  async start(): Promise<void> {
    await this.galaxy.populate(Math.min(innerWidth, innerHeight) < 600 ? 260_000 : 520_000);
    this.resize();
    this.renderer.setAnimationLoop((now) => this.frame(now / 1000));
    canvas.classList.add("ready");
    // Fetch the first system's surfaces while the visitor reads.
    setTimeout(() => this.system(0), 1200);
  }

  system(index: number): StarSystem {
    let found = this.systems.get(index);
    if (!found) { found = new StarSystem(index, this.textures, this.guard.tier === 0); this.systems.set(index, found); }
    return found;
  }

  resize(): void {
    this.width = innerWidth; this.height = innerHeight;
    const quality = this.guard.current;
    this.ratio = quality.pixelRatio;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(this.width, this.height, false);
    this.view.resize(this.width, this.height);
    this.galaxy.resize(this.width * this.ratio, this.height * this.ratio, quality);
    ui.measure();
  }

  private frame(now: number): void {
    const dt = Math.min(now - this.last, 0.1), raw = now - this.last;
    this.last = now;
    if (quick) return;
    if (this.guard.frame(raw)) this.resize();
    // Orbits slow down while a planet is being read, and stop for reduced motion.
    pace += ((place.level === "planet" ? 0.22 : 1) - pace) * Math.min(1, dt * 1.5);
    const step = calm.matches ? 0 : dt;
    time += step * pace;
    this.galaxy.angle += step * (place.level === "galaxy" ? 0.011 : 0.0012);
    this.view.update(now, dt, this.held);
    current = this.view.system >= 0 ? this.system(this.view.system) : undefined;

    const { renderer, view } = this;
    renderer.setRenderTarget(null);
    renderer.clear();
    this.galaxy.render(view, time, this.ratio);
    if (current && view.arrival > 0.001) {
      current.update(time, view, this.width, this.height);
      renderer.clearDepth();
      renderer.render(current.scene, view.systemCamera);
    }
    ui.track(view, this.galaxy, current, this.width, this.height);
  }

  async travel(from: Place, to: Place, jump: boolean, alive: () => boolean): Promise<void> {
    if (to.system >= 0) this.system(to.system);
    // Each system opens with its planets in their opening places as the camera arrives.
    const open = (): void => { if (to.system >= 0 && from.system !== to.system) time = jump || calm.matches ? 0 : -FLIGHT["galaxy>system"]!; };
    if (jump) { open(); return this.view.go(to, 0); }
    if (calm.matches) {
      canvas.classList.add("fade");
      await new Promise((done) => setTimeout(done, 170));
      if (!alive()) return;
      open();
      await this.view.go(to, 0);
      canvas.classList.remove("fade");
      return;
    }
    // Two different systems are joined by a trip through the galaxy.
    if (from.system >= 0 && to.system >= 0 && from.system !== to.system) await this.view.go(HOME, 3);
    if (!alive()) return; // the visitor chose somewhere else on the way
    open();
    await this.view.go(to, FLIGHT[`${from.level}>${to.level}`] ?? 5.2);
  }
}

async function route(first = false): Promise<void> {
  const to = fromHash(), mine = ++ticket;
  if (to === "quick" || !world) {
    const open = quick;
    quick = true;
    document.body.dataset.level = "quick";
    for (const id of ["home", "home-stats", "system", "planet", "to-system", "preview", "pins"]) $(id).hidden = true;
    $("quick").hidden = false;
    if (!first) $("quick-title").focus({ preventScroll: true });
    if (!open) scrollTo(0, 0); // someone may already be reading
    return;
  }
  const from = place, wasQuick = quick;
  quick = false; place = to;
  $("quick").hidden = true; $("pins").hidden = false;
  const same = from.level === to.level && from.system === to.system && from.planet === to.planet;
  if (!same) { ui.show(to, false); arriving = true; await world.travel(from, to, first || wasQuick, () => mine === ticket); }
  if (mine !== ticket) return;
  arriving = false;
  ui.show(to, true);
  if (first) return;
  if (to.level === "planet") $("planet-title").focus({ preventScroll: true });
  else if (from.level === "planet" && to.level === "system" && from.system === to.system && !wasQuick) ui.focusPin(from.planet);
  else if (from.level === "system" && to.level === "galaxy" && !wasQuick) { ui.select(from.system); ui.focusPin(from.system); }
  else $(to.level === "system" ? "system-title" : "headline").focus({ preventScroll: true });
}

function fallBack(message: string): void {
  world?.renderer.setAnimationLoop(null);
  world = undefined;
  $("quick-note").textContent = message; $("quick-note").hidden = false;
  $("toggle").hidden = true;
  document.querySelectorAll<HTMLElement>("[data-enter]").forEach((b) => { b.hidden = true; });
  void route(true);
}

/** Drag, pinch, wheel, tap and arrow keys. */
function listen(scene: Scene3D): void {
  const touches = new Map<number, { x: number; y: number }>();
  let moved = 0, spread = 0;
  const pick = (x: number, y: number): number => {
    let best = -1, low = Infinity;
    ui.spots.forEach((s, i) => { const d = Math.hypot(s.x - x, s.y - y) - Math.max(s.r, 14); if (s.shown && !s.behind && d < 8 && d < low) { low = d; best = i; } });
    return best;
  };
  canvas.addEventListener("pointerdown", (e) => { canvas.setPointerCapture(e.pointerId); touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (touches.size === 1) moved = 0; spread = 0; scene.held = true; });
  canvas.addEventListener("pointermove", (e) => {
    const was = touches.get(e.pointerId);
    if (!was) { canvas.classList.toggle("point", pick(e.clientX, e.clientY) >= 0); return; }
    const dx = e.clientX - was.x, dy = e.clientY - was.y;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved += Math.hypot(dx, dy);
    if (touches.size === 2) {
      const [a, b] = [...touches.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const now = Math.hypot(a.x - b.x, a.y - b.y);
      if (spread) scene.view.zoom(spread / now);
      spread = now;
    } else if (moved > 4) scene.view.drag(dx, dy);
  });
  const end = (e: PointerEvent): void => {
    if (!touches.delete(e.pointerId)) return;
    spread = 0; scene.held = touches.size > 0;
    if (e.type !== "pointerup" || moved > 6 || scene.view.flying) return;
    const hit = pick(e.clientX, e.clientY);
    if (hit < 0) return;
    if (place.level === "galaxy") { if (ui.selected === hit) location.hash = toHash({ level: "system", system: hit, planet: -1 }); else ui.select(hit); }
    else if (place.level === "system") location.hash = toHash({ level: "planet", system: place.system, planet: hit });
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  addEventListener("wheel", (e) => { if (quick || (e.target as Element).closest?.("#planet")) return; e.preventDefault(); scene.view.zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  addEventListener("keydown", (e) => {
    if (quick || e.metaKey || e.ctrlKey || e.altKey) return;
    const turn: Record<string, [number, number]> = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] };
    const by = turn[e.key];
    if (by) { scene.view.drag(...by); e.preventDefault(); }
    else if (e.key === "+" || e.key === "=") scene.view.zoom(0.88);
    else if (e.key === "-") scene.view.zoom(1.14);
  });
}

$("fly").onclick = () => { location.hash = toHash({ level: "system", system: 0, planet: -1 }); };
$("enter").onclick = () => { location.hash = toHash({ level: "system", system: ui.selected, planet: -1 }); };
$("toggle").onclick = () => { location.hash = quick ? toHash(place) : "#/quick"; };
document.querySelectorAll<HTMLElement>("[data-enter]").forEach((b) => { b.onclick = () => { location.hash = `#/${b.dataset.enter}`; }; });
addEventListener("keydown", (e) => { if (e.key === "Escape") goBack(); });
addEventListener("hashchange", () => void route());

try {
  if (!document.createElement("canvas").getContext("webgl2")) throw new Error("no WebGL 2");
  const scene = new Scene3D();
  world = scene;
  if (location.hash === "#/quick") void route(true);
  await scene.start();
  if (world) { listen(scene); await route(true); }
} catch (error) {
  console.warn("3D is not available:", error instanceof Error ? error.message : error);
  fallBack("This browser cannot show the 3D galaxy, so here is everything as a plain page.");
}

// Read-only numbers for the evidence script.
Object.assign(window, {
  nightOrbit: () => world && {
    flying: world.view.flying || arriving, starDistance: world.view.starDistance, held: world.held, level: place.level, fps: world.guard.fps, tier: world.guard.tier, time,
    dressed: current?.dressed ?? true, pixelRatio: world.renderer.getPixelRatio(),
    renderer: world.renderer.getContext().getParameter((world.renderer.getContext().getExtension("WEBGL_debug_renderer_info") ?? { UNMASKED_RENDERER_WEBGL: 0x1f01 }).UNMASKED_RENDERER_WEBGL) as string,
    planets: current?.bodies.map((b) => ({ id: b.data.id, at: b.holder.position.toArray(), orbit: b.data.orbit })), spots: ui.spots,
  },
});