import * as THREE from "three";
import { PROJECTS } from "./data";
import {
  BAKE_FRAG, BEACON_FRAG, BEACON_VERT, COMPOSITE_FRAG, DISC, FULLSCREEN_VERT, MAP_SPAN,
  STARS_FRAG, STARS_VERT, VOLUME_FRAG,
} from "./shaders/galaxy";
import type { StarResult } from "./stars.worker";
import type { Quality } from "./quality";
import type { View } from "./view";

const MAP = 2048;
const READ = 1024;

/** The galaxy: a ray-marched volume, hundreds of thousands of stars, five beacons. */
export class Galaxy {
  /** Turn of the whole disc, radians. */
  angle = 0;
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private flatScene = new THREE.Scene();
  private map: THREE.WebGLRenderTarget;
  private target: THREE.WebGLRenderTarget;
  private volume: THREE.ShaderMaterial;
  private composite: THREE.ShaderMaterial;
  private stars: THREE.ShaderMaterial;
  private deep: THREE.ShaderMaterial;
  private spin = new THREE.Group();
  private scene = new THREE.Scene();
  private farScene = new THREE.Scene();
  private beacons: THREE.Points;
  private points?: THREE.Points;
  private camLocal = new THREE.Vector3();
  private count = 0;

  constructor(private renderer: THREE.WebGLRenderer) {
    this.flatScene.add(this.quad);
    this.quad.frustumCulled = false;
    this.map = this.bake(MAP, true);
    this.target = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.volume = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT, fragmentShader: VOLUME_FRAG, depthTest: false, depthWrite: false,
      blending: THREE.NoBlending,
      uniforms: {
        uMap: { value: this.map.texture }, uCam: { value: new THREE.Vector3() }, uRay: { value: new THREE.Matrix3() },
        uShift: { value: new THREE.Vector2() }, uGain: { value: 1 }, uSteps: { value: 48 }, uSeed: { value: 0 },
      },
    });
    this.composite = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT, fragmentShader: COMPOSITE_FRAG, depthTest: false, depthWrite: false, transparent: true,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, // the canvas itself stays opaque
      uniforms: { uTex: { value: this.target.texture } },
    });
    const starUniforms = () => ({
      uMap: { value: this.map.texture }, uCamLocal: { value: this.camLocal }, uPx: { value: 1 }, uGain: { value: 1 },
      uNear: { value: 100 }, uTime: { value: 0 }, uShift: { value: new THREE.Vector2() },
    });
    const starMaterial = () => new THREE.ShaderMaterial({
      vertexShader: STARS_VERT, fragmentShader: STARS_FRAG, uniforms: starUniforms(),
      blending: THREE.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false,
    });
    this.stars = starMaterial();
    this.deep = starMaterial();
    this.scene.add(this.spin);
    this.farScene.add(this.deepField());
    this.beacons = this.makeBeacons();
    this.spin.add(this.beacons);
  }

  private bake(size: number, mipmaps: boolean): THREE.WebGLRenderTarget {
    const target = new THREE.WebGLRenderTarget(size, size, {
      depthBuffer: false, generateMipmaps: mipmaps,
      minFilter: mipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter,
    });
    target.texture.anisotropy = 8;
    const material = new THREE.ShaderMaterial({ vertexShader: FULLSCREEN_VERT, fragmentShader: BAKE_FRAG, depthTest: false, blending: THREE.NoBlending });
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.flatScene, this.flat);
    this.renderer.setRenderTarget(null);
    material.dispose();
    return target;
  }

  /** Reads the map back and has the worker place the stars. */
  async populate(count: number): Promise<void> {
    const small = this.bake(READ, false);
    const pixels = new Uint8Array(READ * READ * 4);
    await this.renderer.readRenderTargetPixelsAsync(small, 0, 0, READ, READ, pixels);
    small.dispose();
    const worker = new Worker(new URL("./stars.worker.ts", import.meta.url), { type: "module" });
    const result = await new Promise<StarResult>((resolve, reject) => {
      worker.onmessage = (event: MessageEvent<StarResult>) => resolve(event.data);
      worker.onerror = (event) => reject(new Error(event.message || "The star worker failed"));
      worker.postMessage({ map: pixels, size: READ, count, disc: DISC, span: MAP_SPAN }, [pixels.buffer]);
    });
    worker.terminate();
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(result.position, 3));
    geometry.setAttribute("tint", new THREE.BufferAttribute(result.tint, 3, true));
    geometry.setAttribute("lum", new THREE.BufferAttribute(result.lum, 1));
    this.points = new THREE.Points(geometry, this.stars);
    this.points.frustumCulled = false;
    this.spin.add(this.points);
    this.count = count;
  }

  /** Sparse bright stars far outside the galaxy, for a crisp dark sky. */
  private deepField(): THREE.Points {
    const n = 5200, position = new Float32Array(n * 3), tint = new Float32Array(n * 3), lum = new Float32Array(n);
    const colors = [[1, 0.86, 0.7], [0.72, 0.82, 1], [1, 1, 1], [1, 0.72, 0.52]] as const;
    for (let i = 0; i < n; i++) {
      const u = 2 * Math.random() - 1, a = Math.PI * 2 * Math.random(), s = Math.sqrt(1 - u * u), r = 500 + 900 * Math.random();
      position.set([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], i * 3);
      tint.set(colors[Math.floor(Math.random() * colors.length)]!, i * 3);
      lum[i] = Math.min(0.25 + 0.3 * (Math.pow(1 - Math.random(), -0.7) - 1), 7);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geometry.setAttribute("tint", new THREE.BufferAttribute(tint, 3));
    geometry.setAttribute("lum", new THREE.BufferAttribute(lum, 1));
    const points = new THREE.Points(geometry, this.deep);
    points.frustumCulled = false;
    return points;
  }

  private makeBeacons(): THREE.Points {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(PROJECTS.flatMap((_, i) => this.local(i).toArray()), 3));
    geometry.setAttribute("tint", new THREE.Float32BufferAttribute(PROJECTS.flatMap((p) => p.star.color), 3));
    geometry.setAttribute("glow", new THREE.Float32BufferAttribute(PROJECTS.map(() => 1), 1));
    const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
      vertexShader: BEACON_VERT, fragmentShader: BEACON_FRAG, uniforms: { uPx: { value: 1 } },
      blending: THREE.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false,
    }));
    points.frustumCulled = false;
    return points;
  }

  private local(index: number): THREE.Vector3 {
    const { r, angle, height } = PROJECTS[index]!.at, a = (angle * Math.PI) / 180;
    return new THREE.Vector3(Math.cos(a) * r * DISC, height, -Math.sin(a) * r * DISC);
  }

  /** Where a project's star is now, in galaxy units. */
  starPosition(index: number, out = new THREE.Vector3()): THREE.Vector3 {
    return out.copy(this.local(index)).applyAxisAngle(UP, this.angle);
  }

  resize(width: number, height: number, quality: Quality): void {
    this.target.setSize(Math.max(2, Math.round(width * quality.volume)), Math.max(2, Math.round(height * quality.volume)));
    this.volume.uniforms.uSteps!.value = quality.steps;
    if (this.points) this.points.geometry.setDrawRange(0, Math.floor(this.count * quality.stars));
  }

  render(view: View, time: number, pixelRatio: number): void {
    const { renderer } = this, camera = view.galaxyCamera;
    this.spin.rotation.y = this.angle;
    this.camLocal.copy(camera.position).applyAxisAngle(UP, -this.angle);
    // Inside a system the galaxy becomes a quiet sky behind the planets.
    const inside = view.depth;

    const uniforms = this.volume.uniforms;
    const back = new THREE.Matrix4().makeRotationY(-this.angle);
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const e = new THREE.Matrix4().multiplyMatrices(back, camera.matrixWorld).elements;
    (uniforms.uRay!.value as THREE.Matrix3).set(
      e[0]! * tan * camera.aspect, e[4]! * tan, -e[8]!,
      e[1]! * tan * camera.aspect, e[5]! * tan, -e[9]!,
      e[2]! * tan * camera.aspect, e[6]! * tan, -e[10]!,
    );
    (uniforms.uCam!.value as THREE.Vector3).copy(this.camLocal);
    (uniforms.uShift!.value as THREE.Vector2).copy(view.shift);
    uniforms.uGain!.value = THREE.MathUtils.lerp(1.0, 0.16, view.near) * THREE.MathUtils.lerp(1.0, 0.35, inside);
    uniforms.uSeed!.value = 0;
    this.quad.material = this.volume;
    renderer.setRenderTarget(this.target);
    renderer.render(this.flatScene, this.flat);
    renderer.setRenderTarget(null);

    for (const [material, gain, near] of [[this.stars, 1, 110], [this.deep, 1, 900]] as const) {
      material.uniforms.uPx!.value = pixelRatio * 0.8;
      material.uniforms.uTime!.value = time;
      material.uniforms.uNear!.value = near;
      material.uniforms.uGain!.value = material === this.stars ? THREE.MathUtils.lerp(gain, 0.42, inside) : gain;
    }
    renderer.render(this.farScene, camera);
    this.quad.material = this.composite;
    renderer.render(this.flatScene, this.flat);

    const glow = this.beacons.geometry.getAttribute("glow") as THREE.BufferAttribute;
    PROJECTS.forEach((_, i) => {
      const own = i === view.system ? 1 - view.arrival : 1 - 0.75 * inside;
      glow.setX(i, own);
    });
    glow.needsUpdate = true;
    (this.beacons.material as THREE.ShaderMaterial).uniforms.uPx!.value = pixelRatio;
    renderer.render(this.scene, camera);
  }
}

const UP = new THREE.Vector3(0, 1, 0);