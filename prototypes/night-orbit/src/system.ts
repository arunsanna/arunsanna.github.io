import * as THREE from "three";
import { PROJECTS, type Look, type Planet } from "./data";
import {
  AIR_FRAG, BODY_VERT, CORONA_FRAG, CORONA_VERT, ORBIT_FRAG, ORBIT_VERT, PLANET_FRAG, RING_FRAG, RING_VERT, SUN_FRAG,
} from "./shaders/system";
import type { TextureStore } from "./textures";
import type { View } from "./view";

/** Seconds for one turn at orbit radius 17. All others follow from Kepler's third law. */
const YEAR = 34;
const RAD = Math.PI / 180;
export const period = (orbit: number): number => YEAR * Math.pow(orbit / 17, 1.5);

const SURFACE: Record<Look, { air: [number, number, number]; bump: number; soft: number; tilt: number; day: number; top: number }> = {
  earth: { air: [0.32, 0.58, 1.0], bump: 0, soft: 0.09, tilt: 23, day: 26, top: 1.045 },
  mars: { air: [0.55, 0.32, 0.2], bump: 5, soft: 0.04, tilt: 25, day: 28, top: 1.02 },
  jupiter: { air: [0.42, 0.36, 0.3], bump: 0, soft: 0.1, tilt: 6, day: 14, top: 1.02 },
  saturn: { air: [0.4, 0.35, 0.24], bump: 0, soft: 0.1, tilt: 27, day: 15, top: 1.02 },
  moon: { air: [0, 0, 0], bump: 6, soft: 0.01, tilt: 7, day: 46, top: 1.0 },
  mercury: { air: [0, 0, 0], bump: 6, soft: 0.01, tilt: 2, day: 50, top: 1.0 },
  venus: { air: [0.75, 0.55, 0.28], bump: 0, soft: 0.13, tilt: 12, day: 60, top: 1.035 },
  neptune: { air: [0.25, 0.42, 0.95], bump: 0, soft: 0.11, tilt: 28, day: 19, top: 1.035 },
  uranus: { air: [0.4, 0.7, 0.8], bump: 0, soft: 0.11, tilt: 80, day: 20, top: 1.035 },
};
const RING = new THREE.Vector2(1.24, 2.27);

interface Body {
  data: Planet;
  holder: THREE.Group; globe: THREE.Mesh;
  materials: THREE.ShaderMaterial[];
  orbit: THREE.ShaderMaterial;
  day: number;
}

/** Position on an inclined ellipse with the star at one focus, at a time in seconds. */
export function orbitAt(planet: Planet, time: number, out = new THREE.Vector3()): THREE.Vector3 {
  const mean = planet.start * RAD + (2 * Math.PI * time) / period(planet.orbit);
  let e = mean;
  for (let i = 0; i < 5; i++) e -= (e - planet.ecc * Math.sin(e) - mean) / (1 - planet.ecc * Math.cos(e));
  return onEllipse(planet, e, out);
}
function onEllipse(planet: Planet, e: number, out: THREE.Vector3): THREE.Vector3 {
  const a = planet.orbit;
  out.set(a * (Math.cos(e) - planet.ecc), 0, -a * Math.sqrt(1 - planet.ecc ** 2) * Math.sin(e));
  return out.applyAxisAngle(X, planet.incline * RAD).applyAxisAngle(Y, planet.node * RAD);
}
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);

/** One star and its planets, drawn in system units with the star at the origin. */
export class StarSystem {
  readonly bodies: Body[];
  readonly scene = new THREE.Scene();
  private sun: THREE.ShaderMaterial;
  private corona: THREE.ShaderMaterial;
  hot = -1;

  constructor(readonly index: number, private textures: TextureStore, fine: boolean) {
    const { star, planets } = PROJECTS[index]!;
    const color = new THREE.Vector3(...star.color);
    this.sun = new THREE.ShaderMaterial({ vertexShader: BODY_VERT, fragmentShader: SUN_FRAG, uniforms: { uTime: { value: 0 }, uStar: { value: color } } });
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(star.size, 96, 64), this.sun));
    this.corona = new THREE.ShaderMaterial({
      vertexShader: CORONA_VERT, fragmentShader: CORONA_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uStar: { value: color }, uSize: { value: star.size * 6 }, uEdge: { value: 1 / 6 }, uDim: { value: 1 } },
    });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.corona);
    glow.frustumCulled = false; glow.renderOrder = 1;
    this.scene.add(glow);
    this.bodies = planets.map((planet) => this.body(planet, color, fine));
  }

  private body(planet: Planet, star: THREE.Vector3, fine: boolean): Body {
    const look = SURFACE[planet.look], ringed = planet.look === "saturn";
    const holder = new THREE.Group(), tilted = new THREE.Group();
    tilted.rotation.set(0.25, 0, look.tilt * RAD);
    holder.add(tilted);
    const shared = {
      uCenter: { value: new THREE.Vector3() }, uStar: { value: star }, uRadius: { value: planet.size },
      uTint: { value: new THREE.Vector3(...(planet.tint ?? [1, 1, 1])) }, uAir: { value: new THREE.Vector3(...look.air) },
      uRing: { value: null as THREE.Texture | null }, uRingN: { value: new THREE.Vector3(0, 1, 0).applyEuler(tilted.rotation) }, uRingSize: { value: RING },
    };
    const surface = new THREE.ShaderMaterial({
      vertexShader: BODY_VERT, fragmentShader: PLANET_FRAG,
      uniforms: {
        ...shared, uDay: { value: null }, uNight: { value: null }, uClouds: { value: null }, uTexel: { value: new THREE.Vector2(1 / 2048, 1 / 1024) },
        uEarth: { value: planet.look === "earth" ? 1 : 0 }, uBump: { value: look.bump }, uHue: { value: planet.hue ?? 0 }, uCloudTurn: { value: 0 },
        uSoft: { value: look.soft }, uHasRing: { value: ringed ? 1 : 0 }, uReady: { value: 0 },
      },
    });
    const globe = new THREE.Mesh(new THREE.SphereGeometry(planet.size, fine ? 128 : 72, fine ? 96 : 48), surface);
    tilted.add(globe);
    const materials = [surface];
    if (look.top > 1) {
      const air = new THREE.ShaderMaterial({
        vertexShader: BODY_VERT, fragmentShader: AIR_FRAG, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uCenter: shared.uCenter, uAir: shared.uAir, uRadius: shared.uRadius, uTop: { value: look.top } },
      });
      const shell = new THREE.Mesh(new THREE.SphereGeometry(planet.size * look.top, 96, 64), air);
      shell.renderOrder = 2;
      holder.add(shell); materials.push(air);
    }
    if (ringed) {
      const ring = new THREE.ShaderMaterial({ vertexShader: RING_VERT, fragmentShader: RING_FRAG, side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { ...shared, uRingSize: { value: RING.clone().multiplyScalar(planet.size) } } });
      const mesh = new THREE.Mesh(new THREE.RingGeometry(RING.x * planet.size, RING.y * planet.size, 192, 1), ring);
      mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 3;
      tilted.add(mesh); materials.push(ring);
    }
    this.scene.add(holder);
    void this.textures.dress(planet.look).then((maps) => {
      Object.assign(surface.uniforms, { uDay: { value: maps.day }, uNight: { value: maps.night ?? null }, uClouds: { value: maps.clouds ?? null } });
      shared.uRing.value = maps.ring ?? null;
      const image = maps.day.image as { width: number; height: number };
      (surface.uniforms.uTexel!.value as THREE.Vector2).set(1.2 / image.width, 1.2 / image.height);
      surface.uniforms.uReady!.value = 1;
    });
    const orbit = orbitLine(planet, star);
    this.scene.add(orbit.mesh);
    return { data: planet, holder, globe, materials, orbit: orbit.material, day: look.day };
  }

  /** True once every planet has its surface. */
  get dressed(): boolean { return this.bodies.every((b) => b.materials[0]!.uniforms.uReady!.value === 1); }

  update(time: number, view: View, width: number, height: number): void {
    this.sun.uniforms.uTime!.value = time; this.corona.uniforms.uTime!.value = time;
    const close = view.place.level === "planet" ? 1 : 0;
    // Near a planet the star is off to the side; its haze would wash out the sky.
    this.corona.uniforms.uDim!.value += ((close ? 0.12 : 1) - this.corona.uniforms.uDim!.value) * 0.04;
    this.bodies.forEach((body, i) => {
      orbitAt(body.data, time, body.holder.position);
      (body.materials[0]!.uniforms.uCenter!.value as THREE.Vector3).copy(body.holder.position);
      body.globe.rotation.y = (2 * Math.PI * time) / body.day + i * 1.7;
      body.materials[0]!.uniforms.uCloudTurn!.value = (time * 0.0012) % 1;
      const u = body.orbit.uniforms;
      u.uHead!.value = (((body.data.start * RAD) / (2 * Math.PI) + time / period(body.data.orbit)) % 1 + 1) % 1;
      (u.uScreen!.value as THREE.Vector2).set(width, height);
      (u.uBody!.value as THREE.Vector3).copy(body.holder.position);
      const want = close ? 0.12 : 1;
      u.uFade!.value += (want * view.arrival - u.uFade!.value) * 0.08;
      u.uHot!.value += ((this.hot === i ? 1 : 0) - u.uHot!.value) * 0.15;
    });
  }
}

function orbitLine(planet: Planet, star: THREE.Vector3): { mesh: THREE.Mesh; material: THREE.ShaderMaterial } {
  const n = 360, position: number[] = [], next: number[] = [], side: number[] = [], turn: number[] = [], index: number[] = [];
  const p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    onEllipse(planet, (i / n) * 2 * Math.PI, p); onEllipse(planet, ((i + 1) / n) * 2 * Math.PI, q);
    for (const s of [-1, 1]) {
      position.push(p.x, p.y, p.z); next.push(q.x, q.y, q.z); side.push(s); turn.push(i / n);
    }
    if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("next", new THREE.Float32BufferAttribute(next, 3));
  geometry.setAttribute("side", new THREE.Float32BufferAttribute(side, 1));
  geometry.setAttribute("turn", new THREE.Float32BufferAttribute(turn, 1));
  geometry.setIndex(index);
  const material = new THREE.ShaderMaterial({
    vertexShader: ORBIT_VERT, fragmentShader: ORBIT_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uScreen: { value: new THREE.Vector2(1, 1) }, uWidth: { value: 1.7 }, uHead: { value: 0 }, uFade: { value: 0 }, uHot: { value: 0 }, uStar: { value: star }, uBody: { value: new THREE.Vector3() }, uClear: { value: planet.size * (planet.look === "saturn" ? 1.9 : 1.12) } },
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false; mesh.renderOrder = 0;
  return { mesh, material };
}