import * as THREE from "three";
import { PROJECTS } from "./data";

export type Level = "galaxy" | "system" | "planet";
export interface Place { level: Level; system: number; planet: number }

/** System units per galaxy unit. One camera is used at both scales. */
export const SCALE = 1500;

interface Pose { yaw: number; pitch: number; zoom: number }
interface Shot { target: THREE.Vector3; dir: THREE.Vector3; up: THREE.Vector3; dist: number; shift: THREE.Vector2; roll: number }

const LIMITS: Record<Level, [number, number]> = { galaxy: [0.35, 1.8], system: [0.45, 2.0], planet: [0.62, 2.6] };
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, smooth = THREE.MathUtils.smoothstep;
const Y = new THREE.Vector3(0, 1, 0);

export interface World {
  /** Star position in galaxy units. */
  star(system: number): THREE.Vector3;
  /** Planet position in system units, measured from its star. */
  planet(system: number, planet: number): THREE.Vector3;
}

/** The camera. Moves between galaxy, system and planet in one continuous flight. */
export class View {
  readonly galaxyCamera = new THREE.PerspectiveCamera(40, 1, 0.0001, 5000);
  readonly systemCamera = new THREE.PerspectiveCamera(40, 1, 0.1, 5000);
  readonly shift = new THREE.Vector2();
  place: Place = { level: "galaxy", system: -1, planet: -1 };
  /** The system whose scale the camera is anchored to, -1 for none yet. */
  system = -1;
  /** 0 out in the galaxy, 1 inside a system. */
  depth = 0;
  /** 0 far from the disc, 1 once the camera is down among the stars. */
  near = 0;
  /** 0 while the star is a point, 1 once its disc is visible. */
  arrival = 0;
  /** Camera distance to the anchored star, system units. */
  starDistance = 1e9;
  private pose: Record<Level, Pose> = View.poses();
  private spin = { x: 0, y: 0 };
  private flight?: { from: () => Shot; start: number; time: number; done: () => void };
  private last?: Shot;
  private width = 1; private height = 1;

  constructor(private world: World) {}

  private static poses(): Record<Level, Pose> {
    return { galaxy: { yaw: 0.35, pitch: 0.66, zoom: 1 }, system: { yaw: 0.5, pitch: 0.42, zoom: 1 }, planet: { yaw: 0.74, pitch: 0.2, zoom: 1 } };
  }

  /** A low, centred look along the disc, used only to render the Quick view banner. */
  sideOn(): void { this.level = true; this.pose.galaxy = { yaw: 0.9, pitch: 0.085, zoom: 0.95 }; }
  private level = false;

  get flying(): boolean { return !!this.flight; }
  private get tall(): boolean { return this.width < 760; }

  resize(width: number, height: number): void { this.width = width; this.height = height; }

  private shot(place: Place, pose: Pose): Shot {
    const { yaw, pitch, zoom } = pose, tall = this.tall;
    const turn = (y: number, p: number) => new THREE.Vector3(Math.cos(p) * Math.sin(y), Math.sin(p), Math.cos(p) * Math.cos(y));
    if (place.level === "galaxy") {
      return {
        target: this.anchor().multiplyScalar(-1), dir: turn(yaw, pitch), up: Y.clone(), dist: (tall ? 205 : 126) * zoom,
        shift: tall || this.level ? new THREE.Vector2() : new THREE.Vector2(0.28, 0.08), roll: this.level ? 0 : tall ? -0.42 : -0.78,
      };
    }
    if (place.level === "system") {
      const last = PROJECTS[place.system]!.planets.at(-1)!.orbit;
      return {
        target: new THREE.Vector3(), dir: turn(yaw, pitch), up: Y.clone(), dist: ((tall ? 2.5 : 1.28) * last * zoom) / SCALE,
        shift: tall ? new THREE.Vector2(0, -0.10) : new THREE.Vector2(0.24, 0), roll: tall ? 0.5 : 0.16,
      };
    }
    const at = this.world.planet(place.system, place.planet);
    const size = PROJECTS[place.system]!.planets[place.planet]!.size;
    // Yaw is measured from the line to the star, so the day side stays in view.
    const toStar = at.clone().multiplyScalar(-1).normalize();
    const side = new THREE.Vector3().crossVectors(Y, toStar).normalize();
    const up = new THREE.Vector3().crossVectors(toStar, side);
    const dir = toStar.multiplyScalar(Math.cos(yaw) * Math.cos(pitch)).addScaledVector(side, -Math.sin(yaw) * Math.cos(pitch)).addScaledVector(up, Math.sin(pitch));
    return {
      target: at.divideScalar(SCALE), dir, up, dist: ((tall ? 7.6 : 3.15) * size * zoom) / SCALE,
      shift: tall ? new THREE.Vector2(0, 0.36) : new THREE.Vector2(-0.46, -0.10), roll: -0.1,
    };
  }

  /** Flies to a place. With seconds 0 the camera is simply there. */
  go(to: Place, seconds: number): Promise<void> {
    const from = this.place, pose = { ...this.pose[from.level] }, broken = this.flight ? this.last : undefined;
    const before = this.anchor();
    this.flight?.done();
    if (to.system >= 0) this.system = to.system;
    // A flight cut short carries on from where the camera is now.
    broken?.target.add(before).sub(this.anchor());
    const start = broken ? () => broken : () => this.shot(from, pose);
    const fresh = View.poses()[to.level];
    if (to.level !== "galaxy" || from.level === "galaxy") this.pose[to.level] = to.level === "system" && from.level === "planet" ? this.pose.system : fresh;
    this.place = to; this.spin = { x: 0, y: 0 };
    if (seconds <= 0) { this.flight = undefined; return Promise.resolve(); }
    return new Promise((resolve) => { this.flight = { from: start, start: -1, time: seconds, done: resolve }; });
  }

  drag(dx: number, dy: number): void {
    if (this.flight) return;
    const pose = this.pose[this.place.level], roll = this.shot(this.place, pose).roll;
    const c = Math.cos(roll), s = Math.sin(roll);
    const k = 0.0052;
    this.spin.x = -(dx * c - dy * s) * k; this.spin.y = (dx * s + dy * c) * k;
    this.nudge(this.spin.x, this.spin.y);
  }
  private nudge(yaw: number, pitch: number): void {
    const pose = this.pose[this.place.level];
    pose.yaw += yaw; pose.pitch = clamp(pose.pitch + pitch, -1.45, 1.45);
  }
  zoom(factor: number): void {
    if (this.flight) return;
    const [lo, hi] = LIMITS[this.place.level], pose = this.pose[this.place.level];
    pose.zoom = clamp(pose.zoom * factor, lo, hi);
  }

  update(now: number, dt: number, held: boolean): void {
    if (!held && !this.flight && Math.abs(this.spin.x) + Math.abs(this.spin.y) > 1e-5) {
      const keep = Math.exp(-dt * 3.2);
      this.spin.x *= keep; this.spin.y *= keep;
      this.nudge(this.spin.x * dt * 60, this.spin.y * dt * 60);
    }
    let shot = this.shot(this.place, this.pose[this.place.level]);
    if (this.flight) {
      const f = this.flight;
      if (f.start < 0) f.start = now;
      const s = clamp((now - f.start) / f.time, 0, 1);
      shot = this.between(f.from(), shot, s);
      if (s >= 1) { this.flight = undefined; f.done(); }
    }
    this.last = shot;
    this.apply(shot);
  }

  private anchor(): THREE.Vector3 { return this.system >= 0 ? this.world.star(this.system) : new THREE.Vector3(); }

  private between(a: Shot, b: Shot, s: number): Shot {
    const e = s < 0.5 ? 4 * s * s * s : 1 - Math.pow(-2 * s + 2, 3) / 2;
    const scale = Math.log(b.dist / a.dist);
    let dist = a.dist * Math.exp(scale * e), w: number;
    if (Math.abs(scale) > 0.9) {
      // Distance falls by equal ratios, so the galaxy, the star and the planets
      // each get their share of the flight.
      const inward = scale < 0;
      w = (dist - b.dist) / (a.dist - b.dist);
      if (inward) w *= 1 - smooth(e, 0.05, 0.62);
      else w = 1 - (1 - w) * smooth(e, 0.38, 0.95);
    } else {
      w = 1 - e;
      dist += Math.sin(Math.PI * e) * a.target.distanceTo(b.target) * 0.45;
    }
    const dir = a.dir.clone().lerp(b.dir, e);
    if (dir.lengthSq() < 0.05) dir.addScaledVector(Y, 0.4);
    dir.normalize();
    return {
      target: b.target.clone().lerp(a.target, w), dir, dist, up: a.up.clone().lerp(b.up, e).normalize(),
      shift: a.shift.clone().lerp(b.shift, e), roll: lerp(a.roll, b.roll, e),
    };
  }

  private apply(shot: Shot): void {
    const offset = shot.target.clone().addScaledVector(shot.dir, shot.dist);
    // Never fly through a star.
    if (this.system >= 0) {
      const keep = (PROJECTS[this.system]!.star.size * 1.9) / SCALE, d = offset.length();
      if (d < keep) offset.multiplyScalar(keep / Math.max(d, 1e-9));
    }
    const aim = shot.target.clone().sub(offset).normalize();
    const basis = new THREE.Matrix4().lookAt(new THREE.Vector3(), aim, shot.up);
    const turn = new THREE.Quaternion().setFromRotationMatrix(basis).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), shot.roll));
    const anchor = this.anchor();
    const fromStar = offset.length();
    this.starDistance = this.system >= 0 ? fromStar * SCALE : 1e9;
    this.depth = this.system >= 0 ? 1 - smooth(Math.log10(fromStar), -1.0, 0.9) : 0;
    this.near = this.system >= 0 ? 1 - smooth(Math.log10(fromStar), 0.35, 1.55) : 0;
    this.arrival = this.system >= 0 ? 1 - smooth(Math.log10(fromStar), -0.5, 0.25) : 0;
    this.shift.copy(shot.shift);

    this.place3d(this.galaxyCamera, offset.clone().add(anchor), turn, 0.0001, 5000);
    const near = clamp(shot.dist * SCALE * 0.02, 0.02, 50);
    this.place3d(this.systemCamera, offset.multiplyScalar(SCALE), turn, near, this.starDistance + 600);
  }

  private place3d(camera: THREE.PerspectiveCamera, position: THREE.Vector3, turn: THREE.Quaternion, near: number, far: number): void {
    camera.position.copy(position); camera.quaternion.copy(turn);
    camera.near = near; camera.far = far; camera.aspect = this.width / this.height;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = -this.shift.x;
    camera.projectionMatrix.elements[9] = -this.shift.y;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
  }

  /** Projects a point to CSS pixels. z is above 0 in front of the camera. */
  screen(point: THREE.Vector3, scale: "galaxy" | "system"): { x: number; y: number; z: number } {
    const camera = scale === "galaxy" ? this.galaxyCamera : this.systemCamera;
    const v = point.clone().applyMatrix4(camera.matrixWorldInverse), z = -v.z;
    v.applyMatrix4(camera.projectionMatrix);
    return { x: (v.x * 0.5 + 0.5) * this.width, y: (0.5 - v.y * 0.5) * this.height, z };
  }
  /** Size on screen, in CSS pixels, of a length seen at depth z. */
  pixels(length: number, z: number): number {
    return ((length / z) * this.height) / (2 * Math.tan((this.systemCamera.fov * Math.PI) / 360));
  }
}