// Shared GLSL helpers: hash, value noise, fractal and ridged noise.
export const NOISE = /* glsl */ `
float hash13(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float hash12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 hash22(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float vnoise(vec3 p){
  vec3 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1,0,0)), f.x), mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x), mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p, int octaves){
  float a = .5, s = 0., n = 0.;
  for (int i = 0; i < 9; i++) {
    if (i >= octaves) break;
    s += a * vnoise(p); n += a; a *= .52;
    p = p.yzx * 2.03 + 17.1;
  }
  return s / n;
}
float ridged(vec3 p, int octaves){
  float a = .5, s = 0., n = 0., w = 1.;
  for (int i = 0; i < 9; i++) {
    if (i >= octaves) break;
    float v = 1. - abs(2. * vnoise(p) - 1.);
    v *= v; s += a * v * w; n += a; w = clamp(v * 1.6, 0., 1.); a *= .55;
    p = p.yzx * 2.07 + 11.7;
  }
  return s / n;
}`;
