import { NOISE } from "./noise";

export const BODY_VERT = /* glsl */ `
varying vec2 vUv; varying vec3 vPos; varying vec3 vN; varying vec3 vT; varying vec3 vObj;
void main(){
  vUv = uv; vObj = position;
  mat3 m = mat3(modelMatrix);
  vN = normalize(m * normal);
  vT = normalize(m * vec3(-normal.z, 0., normal.x + 1e-5));
  vec4 w = modelMatrix * vec4(position, 1.);
  vPos = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

// A planet lit only by its star, which sits at the origin.
export const PLANET_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv; varying vec3 vPos; varying vec3 vN; varying vec3 vT;
uniform sampler2D uDay, uNight, uClouds, uRing;
uniform vec3 uCenter, uStar, uAir, uTint, uRingN;
uniform vec2 uTexel, uRingSize;
uniform float uRadius, uEarth, uBump, uHue, uCloudTurn, uSoft, uHasRing, uReady;
vec3 hue(vec3 c, float a){
  const vec3 k = vec3(.57735); float s = sin(a), o = cos(a);
  return max(c * o + cross(k, c) * s + k * dot(k, c) * (1. - o), 0.);
}
float grey(vec2 u){ return dot(texture2D(uDay, u).rgb, vec3(.33)); }
void main(){
  vec3 N = normalize(vN), T = normalize(vT), Bi = cross(N, T);
  vec3 L = normalize(-vPos), V = normalize(cameraPosition - vPos);
  float flat_ = dot(N, L);
  if (uBump > 0.) {
    float h = grey(vUv);
    float dx = grey(vUv + vec2(uTexel.x, 0.)) - h, dy = grey(vUv + vec2(0., uTexel.y)) - h;
    N = normalize(N - uBump * (T * dx - Bi * dy * -1.));
  }
  float ndl = dot(N, L);
  vec3 day = pow(texture2D(uDay, vUv).rgb, vec3(2.2));
  day = hue(day, uHue) * uTint;
  float light = clamp((ndl + uSoft) / (1. + uSoft), 0., 1.);
  light *= smoothstep(-uSoft - .02, uSoft + .06, flat_);
  vec3 star = mix(vec3(1.), uStar, .16);
  vec3 dusk = mix(vec3(1.), vec3(1.25, .62, .34), uSoft * 5. * (1. - smoothstep(0., .3, flat_)));
  vec3 col;
  if (uEarth > .5) {
    vec2 cu = vUv + vec2(uCloudTurn, 0.);
    float cloud = smoothstep(.16, .86, texture2D(uClouds, cu).r);
    vec2 toward = vec2(dot(L, T), dot(L, Bi)) * .0022;
    float shade = smoothstep(.10, .95, texture2D(uClouds, cu + toward).r);
    float sea = smoothstep(.0, .05, day.b - day.r * 1.15);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.), 90.) * .14 + pow(max(dot(N, H), 0.), 12.) * .03;
    day = mix(day, day * vec3(.20, .47, .66), sea);
    day = max(mix(vec3(dot(day, vec3(.3, .55, .15))), day, 1.02), 0.);
    vec3 ground = day * 1.35 * (1. - .55 * shade) + sea * spec * (1. - cloud);
    col = mix(ground, vec3(.92, .95, 1.), cloud * .92) * light * star * dusk;
    vec3 city = pow(texture2D(uNight, vUv).rgb, vec3(1.7)) * vec3(1.5, 1.05, .6);
    col += city * smoothstep(.06, -.16, flat_) * (1. - .75 * cloud) * 1.7;
    col += day * vec3(.0010, .0014, .0024);
  } else {
    col = day * 1.35 * light * star * dusk + day * .0012;
  }
  if (uHasRing > .5) {
    // Ring shadow on the globe.
    float dn = dot(L, uRingN);
    float t = dot(uCenter - vPos, uRingN) / (abs(dn) < 1e-4 ? 1e-4 : dn);
    if (t > 0.) {
      float r = length(vPos + L * t - uCenter) / uRadius;
      float u = (r - uRingSize.x) / (uRingSize.y - uRingSize.x);
      if (u > 0. && u < 1.) col *= 1. - .78 * texture2D(uRing, vec2(u, .5)).a;
    }
  }
  float rim = pow(1. - max(dot(normalize(vN), V), 0.), 3.2);
  col += uAir * rim * smoothstep(-.18, .45, flat_) * .85;
  col = 1. - exp(-col * 1.7);
  gl_FragColor = vec4(pow(col, vec3(1. / 2.2)) * uReady, 1.);
}`;

// The thin air glow outside a planet's edge.
export const AIR_FRAG = /* glsl */ `
precision highp float;
varying vec3 vPos;
uniform vec3 uCenter, uAir; uniform float uRadius, uTop;
void main(){
  vec3 rd = normalize(vPos - cameraPosition);
  vec3 oc = uCenter - cameraPosition;
  float along = dot(oc, rd);
  vec3 near = cameraPosition + rd * along - uCenter;
  float alt = (length(near) / uRadius - 1.) / (uTop - 1.);
  if (alt > 1.) discard;
  float day = smoothstep(-.28, .45, dot(normalize(near), normalize(-uCenter)));
  float g = exp(-max(alt, 0.) * 4.2) * (1. - max(alt, 0.));
  gl_FragColor = vec4(uAir * g * day * .95, 1.);
}`;

export const RING_VERT = /* glsl */ `
varying vec3 vPos; varying float vU;
uniform vec2 uRingSize;
void main(){
  vU = (length(position.xy) - uRingSize.x) / (uRingSize.y - uRingSize.x);
  vec4 w = modelMatrix * vec4(position, 1.); vPos = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
export const RING_FRAG = /* glsl */ `
precision highp float;
varying vec3 vPos; varying float vU;
uniform sampler2D uRing; uniform vec3 uCenter, uStar, uTint, uRingN; uniform float uRadius;
void main(){
  vec4 t = texture2D(uRing, vec2(clamp(vU, .002, .998), .5));
  vec3 L = normalize(-vPos), V = normalize(cameraPosition - vPos);
  // The globe throws its shadow across the ring.
  vec3 oc = uCenter - vPos; float along = dot(oc, L);
  float miss = length(oc - L * along) / uRadius;
  float lit = along > 0. ? smoothstep(.97, 1.03, miss) : 1.;
  float same = step(0., dot(V, uRingN) * dot(L, uRingN));
  vec3 col = pow(t.rgb, vec3(1.8)) * uTint * mix(vec3(1.), uStar, .4) * lit * mix(.45, 1.15, same);
  gl_FragColor = vec4(pow(1. - exp(-col * 1.7), vec3(1. / 2.2)), t.a * .95);
}`;

export const SUN_FRAG = /* glsl */ `
precision highp float;
varying vec3 vObj; varying vec3 vN; varying vec3 vPos;
uniform float uTime; uniform vec3 uStar;
${NOISE}
void main(){
  vec3 p = normalize(vObj);
  float t = uTime * .05;
  vec3 warp = vec3(fbm(p * 3. + t, 3), fbm(p * 3. + 7. - t, 3), fbm(p * 3. + 13., 3)) - .5;
  float cells = ridged(p * 11. + warp * 2.4 + vec3(0., t * 2., 0.), 5);
  float grain = fbm(p * 46. + warp * 5. - t * 3., 4);
  float large = fbm(p * 2.6 + warp * 1.5 + t * .6, 4);
  float spots = smoothstep(.36, .25, fbm(p * 5.5 + warp + 21., 4));
  float fibre = ridged(p * 24. + warp * 7. + t, 5);
  float flare = smoothstep(.58, .78, large);
  float heat = .60 + .20 * (cells - .3) + .34 * (fibre - .35) + .34 * (grain - .5) + .30 * (large - .5) + flare * (.18 + .3 * fibre) - spots * .16;
  float mu = max(dot(normalize(vN), normalize(cameraPosition - vPos)), 0.);
  heat *= mix(.70, 1.05, pow(mu, .55));
  float pale = min(uStar.r, min(uStar.g, uStar.b));
  vec3 deep = uStar * uStar * mix(vec3(.86, .74, .62), vec3(.62, .74, .92), smoothstep(.7, .85, pale));
  vec3 mid = mix(uStar, vec3(1.), .12);
  vec3 hot = mix(uStar, vec3(1.), .72);
  vec3 col = mix(deep, mid, smoothstep(.16, .60, heat));
  col = mix(col, hot, smoothstep(.50, 1.02, heat));
  col = mix(col, mix(deep, mid, .55), pow(1. - mu, 2.5) * .7);
  gl_FragColor = vec4(col * 1.08, 1.);
}`;

export const CORONA_VERT = /* glsl */ `
varying vec2 vP; uniform float uSize;
void main(){
  vP = position.xy;
  vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  gl_Position = projectionMatrix * viewMatrix * vec4((r * position.x + u * position.y) * uSize, 1.);
}`;
export const CORONA_FRAG = /* glsl */ `
precision highp float;
varying vec2 vP; uniform float uTime, uEdge, uDim; uniform vec3 uStar;
${NOISE}
void main(){
  float r = length(vP) / uEdge;      // 1 at the star's edge
  if (r < .9) discard;
  vec2 d = normalize(vP);
  float x = max(r - 1., 0.);
  float t = uTime * .06;
  float rays = fbm(vec3(d * 3.2, x * 1.3 - t), 5), hair = fbm(vec3(d * 24., x * .9 - t * 1.4), 4);
  float reach = .8 + .75 * smoothstep(.30, .80, rays);
  float glow = exp(-x * 5.6 / reach) * (.78 + .24 * hair) + .16 * exp(-x * 2.0);
  // Loops of hot gas near the edge.
  float loops = ridged(vec3(d * 6.5, x * 5. + t * .5) + 4., 5);
  float prom = smoothstep(.50, .86, loops) * exp(-x * 11.) * smoothstep(.40, .66, fbm(vec3(d * 2.6, 3. + t * .4), 3));
  float edge = 1. - smoothstep(.72, 1., length(vP));
  vec3 col = uStar * glow + mix(uStar, vec3(1.), .25) * prom * 2.4;
  col = (1. - exp(-col * 1.35)) * edge * uDim;
  gl_FragColor = vec4(max(col + (hash12(gl_FragCoord.xy) - .5) / 255. * step(.004, col.r + col.g + col.b), 0.), 1.);
}`;

// Orbit as a thin screen-space ribbon that glows behind the moving planet.
export const ORBIT_VERT = /* glsl */ `
attribute vec3 next; attribute float side, turn;
varying vec3 vAt;
uniform vec2 uScreen; uniform float uWidth;
varying float vTurn; varying float vSide;
vec4 clipTo(vec4 a, vec4 b){ float n = .02; return a.w < n && b.w > n ? mix(a, b, (n - a.w) / (b.w - a.w)) : a; }
void main(){
  mat4 m = projectionMatrix * modelViewMatrix;
  vec4 a = m * vec4(position, 1.), b = m * vec4(next, 1.);
  vec4 p = clipTo(a, b), q = clipTo(b, a);
  if (a.w < .02 && b.w < .02) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec2 dir = (q.xy / q.w - p.xy / p.w) * uScreen;
  float l = length(dir);
  dir = l > 1e-5 ? dir / l : vec2(1., 0.);
  p.xy += vec2(-dir.y, dir.x) * side * uWidth / uScreen * p.w;
  vTurn = turn; vSide = side; vAt = position;
  gl_Position = p;
}`;
export const ORBIT_FRAG = /* glsl */ `
precision highp float;
varying float vTurn; varying float vSide;
uniform float uHead, uFade, uHot, uClear; uniform vec3 uStar, uBody;
varying vec3 vAt;
void main(){
  float back = fract(uHead - vTurn);
  float trail = exp(-back * 7.);
  float soft = smoothstep(1., .35, abs(vSide));
  vec3 base = mix(vec3(.76, .78, .84), vec3(1., .97, .92), max(uHot, trail * .8));
  float a = mix(.20, .55, uHot) + trail * .75;
  // The line stops short of its planet, so it never crosses the surface.
  a *= smoothstep(uClear, uClear * 1.35, distance(vAt, uBody));
  gl_FragColor = vec4(base, a * soft * uFade);
}`;