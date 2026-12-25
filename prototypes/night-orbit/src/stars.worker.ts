// Places the galaxy's stars off the main thread. The baked disc map decides
// where they go, so stars, glow and dust line up.
export interface StarRequest { map: Uint8Array; size: number; count: number; disc: number; span: number }
export interface StarResult { position: Float32Array; tint: Uint8Array; lum: Float32Array }

let seed = 0x2f6e2b1;
function rnd(): number {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2831853 * rnd());
const twoSided = (h: number) => (rnd() < 0.5 ? -1 : 1) * -Math.log(1 - rnd()) * h;

/** Cumulative table of one map channel, for drawing cells by brightness. */
function table(map: Uint8Array, size: number, channel: number, power: number): Float64Array {
  const sums = new Float64Array(size * size);
  let total = 0;
  for (let i = 0; i < sums.length; i++) {
    const v = map[i * 4 + channel]! / 255;
    total += Math.pow(v * v, power);
    sums[i] = total;
  }
  return sums;
}
function draw(sums: Float64Array): number {
  const x = rnd() * sums[sums.length - 1]!;
  let lo = 0, hi = sums.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (sums[mid]! < x) lo = mid + 1; else hi = mid; }
  return lo;
}

function mix(a: number[], b: number[], t: number): number[] { return a.map((v, i) => v + (b[i]! - v) * t); }
const GOLD = [255, 196, 128], IVORY = [255, 236, 208], WHITE = [246, 248, 255], BLUE = [150, 186, 255], DEEP = [112, 150, 255], RED = [255, 150, 104], PINK = [255, 96, 140];

self.onmessage = (event: MessageEvent<StarRequest>) => {
  const { map, size, count, disc, span } = event.data;
  const position = new Float32Array(count * 3), tint = new Uint8Array(count * 3), lum = new Float32Array(count);
  const old = table(map, size, 0, 0.8), young = table(map, size, 2, 1.15), pink = table(map, size, 3, 1);
  const cell = (2 * span * disc) / size;
  const at = (index: number): [number, number] => [
    ((index % size) + rnd()) * cell - span * disc,
    (Math.floor(index / size) + rnd()) * cell - span * disc,
  ];

  // Open clusters: tight knots of blue stars that sit on the arms.
  const clusters: { x: number; y: number; z: number; s: number }[] = [];
  for (let i = 0; i < 900; i++) {
    const [x, z] = at(draw(young));
    clusters.push({ x, z, y: gauss() * 0.28, s: 0.05 + 0.32 * Math.pow(rnd(), 2) });
  }

  for (let i = 0; i < count; i++) {
    const pick = rnd();
    let x = 0, y = 0, z = 0, color = WHITE, l = 0;
    // Few bright stars, many faint ones.
    const bright = Math.pow(1 - rnd(), -0.55) - 1;
    // Old stars are all alike, so they stay fine grained; young ones range widely.
    const calm = Math.min(bright, 2.2);
    if (pick < 0.36) {
      [x, z] = at(draw(old));
      const r = Math.hypot(x, z) / disc;
      y = twoSided(0.55 + 1.3 * Math.exp(-r * 6));
      color = mix(rnd() < 0.18 ? RED : GOLD, IVORY, rnd());
      l = 0.035 + 0.05 * calm;
    } else if (pick < 0.78) {
      [x, z] = at(draw(young));
      y = twoSided(0.26);
      color = mix(rnd() < 0.5 ? BLUE : DEEP, WHITE, rnd() * 0.9);
      l = 0.05 + 0.08 * Math.min(bright, 9);
    } else if (pick < 0.88) {
      const c = clusters[Math.floor(Math.pow(rnd(), 1.4) * clusters.length)]!;
      x = c.x + gauss() * c.s; y = c.y + gauss() * c.s * 0.7; z = c.z + gauss() * c.s;
      color = mix(BLUE, WHITE, rnd());
      l = 0.09 + 0.15 * Math.min(bright, 8);
    } else if (pick < 0.90) {
      [x, z] = at(draw(pink));
      y = gauss() * 0.2;
      color = mix(PINK, WHITE, rnd() * 0.35);
      l = 0.12 + 0.1 * bright;
    } else if (pick < 0.985) {
      // Bar and bulge.
      const k = -Math.log(1 - rnd()) * 0.36;
      const u = 2 * rnd() - 1, a = 6.2831853 * rnd(), s = Math.sqrt(1 - u * u);
      x = 11 * k * s * Math.cos(a); y = 4.1 * k * u; z = 4.6 * k * s * Math.sin(a);
      color = mix(GOLD, IVORY, rnd());
      l = 0.028 + 0.028 * calm;
    } else {
      // Thin halo above and below the disc: these give the strongest parallax.
      const k = disc * (0.15 + 1.25 * Math.pow(rnd(), 1.6));
      const u = 2 * rnd() - 1, a = 6.2831853 * rnd(), s = Math.sqrt(1 - u * u);
      x = k * s * Math.cos(a); y = k * u * 0.75; z = k * s * Math.sin(a);
      color = mix(rnd() < 0.5 ? IVORY : BLUE, WHITE, rnd());
      l = 0.07 + 0.13 * bright;
    }
    position.set([x, y, z], i * 3);
    tint.set(color, i * 3);
    lum[i] = Math.min(l, 6);
  }
  const result: StarResult = { position, tint, lum };
  (self as unknown as Worker).postMessage(result, { transfer: [position.buffer, tint.buffer, lum.buffer] });
};