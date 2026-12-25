import * as THREE from "three";
import type { Look } from "./data";

export interface Maps { day: THREE.Texture; night?: THREE.Texture; clouds?: THREE.Texture; ring?: THREE.Texture }

/** Loads planet maps once, decoded off the main thread and shared by all systems. */
export class TextureStore {
  private cache = new Map<string, Promise<THREE.Texture>>();
  constructor(private renderer: THREE.WebGLRenderer, private small: boolean) {}

  private load(file: string): Promise<THREE.Texture> {
    let texture = this.cache.get(file);
    if (!texture) { texture = this.fetch(file); this.cache.set(file, texture); }
    return texture;
  }

  private async fetch(file: string): Promise<THREE.Texture> {
    const response = await fetch(`${import.meta.env.BASE_URL}textures/solarsystemscope/${file}`);
    if (!response.ok) throw new Error(`Texture ${file} did not load (${response.status})`);
    const image = await createImageBitmap(await response.blob(), { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });
    const texture = new THREE.Texture(image);
    texture.flipY = false;
    texture.wrapS = file.includes("ring") ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    this.renderer.initTexture(texture);
    return texture;
  }

  async dress(look: Look): Promise<Maps> {
    const size = this.small ? "s" : "l", file = (name: string) => this.load(`${name}-${size}.webp`);
    if (look === "earth") {
      const [day, night, clouds] = await Promise.all([file("earth-day"), file("earth-night"), file("earth-clouds")]);
      return { day, night, clouds };
    }
    if (look === "saturn") {
      const [day, ring] = await Promise.all([file("saturn"), this.load("saturn-ring.png")]);
      return { day, ring };
    }
    return { day: await file(look) };
  }
}
