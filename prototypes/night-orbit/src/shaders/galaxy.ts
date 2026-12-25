import { NOISE } from "./noise";

/** Disc radius in galaxy units. The baked map covers a square of MAP_SPAN times that. */
export const DISC = 50;
export const MAP_SPAN = 1.2;

export const FULLSCREEN_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

// Bakes the disc once, seen from above. R old warm light, G dust, B young blue
// light, A pink nebulae. Everything 3D (the volume and the stars) samples it.
export const BAKE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
${NOISE}
const float PI = 3.14159265;
const float BAR = .23;
const float WIND = 2.2;             // 1 / tan(pitch), pitch about 24 degrees
float wrap(float a, float n){ float s = 2. * PI / n; return mod(a + s * .5, s) - s * .5; }
void main(){
  vec2 p = (vUv * 2. - 1.) * ${MAP_SPAN.toFixed(2)};
  vec2 wp = p + .075 * (vec2(fbm(vec3(p * 3.2, 1.7), 5), fbm(vec3(p * 3.2, 9.2), 5)) - .5)
              + .024 * (vec2(fbm(vec3(p * 13., 4.7), 5), fbm(vec3(p * 13., 6.2), 5)) - .5);
  float r = length(wp), th = atan(wp.y, wp.x), lr = log(max(r, .02) / BAR);
  float phi = th - lr * WIND;       // arms are straight lines in this angle
  // Noise in unwound space runs along the arms and has no seam.
  vec3 q = vec3(cos(phi), sin(phi), lr * 1.1);
  float streak = ridged(q * vec3(8., 8., 7.) + 3., 7);
  float fine = ridged(q * vec3(21., 21., 24.) + 8., 6);
  float feather = ridged(vec3(cos(th - lr * 1.3), sin(th - lr * 1.3), lr * 1.6) * 11., 6);
  float clump = fbm(vec3(wp * 13., 2.), 6);
  float knots = fbm(vec3(wp * 44., 5.), 4);
  float patches = fbm(q * vec3(5., 5., 7.) + 31., 5);

  float across = r * .36;           // angle to distance across an arm
  float d2 = wrap(phi, 2.) * across;
  float d4 = wrap(phi - .95 - .25 * lr, 2.) * across;
  float width = .036 + .075 * r;
  float main2 = exp(-pow(d2 / width, 2.));
  float minor = exp(-pow(d4 / (width * .8), 2.)) * smoothstep(.28, .5, r) * .85;
  float armIn = smoothstep(BAR * .75, BAR * 1.3, r);
  float edge = smoothstep(1.02, .34, r + .34 * (patches - .5) + .14 * (clump - .5));
  edge = pow(edge, 1.35);
  float arm = max(main2, minor) * armIn * edge;
  float disc = smoothstep(.05, .24, r) * edge;

  // Dark lanes along the bar's leading edges.
  float barLane = exp(-pow((wp.y - .030 * sign(wp.x) - .16 * wp.x * abs(wp.x)) / .010, 2.))
                * smoothstep(.035, .09, abs(wp.x)) * smoothstep(BAR * 1.3, BAR * .9, abs(wp.x));

  // Old stars pile up along the bar, not in a round disc.
  float barred = length(wp * vec2(1., 2.7));
  float old = (exp(-barred / .17) * 1.15 + exp(-r / .2) * .22) * (.75 + .5 * arm) + .115 * disc * (.55 + .95 * arm);
  old *= .78 + .44 * clump;

  // Dust hugs the inner edge of each arm, then feathers out between the arms.
  float lane = exp(-pow((d2 + width * .80) / (width * .42), 2.))
             + .8 * exp(-pow((d4 + width * .72) / (width * .40), 2.)) * smoothstep(.36, .56, r);
  float web = pow(smoothstep(.30, .80, streak), 1.6) * .75 + pow(smoothstep(.36, .82, feather), 1.6) * .55 + pow(smoothstep(.34, .85, fine), 1.5) * .42;
  float dust = lane * armIn * edge * (.25 + 1.5 * streak) * 1.25 + web * disc * (.85 + .45 * arm) + barLane * (.35 + 1.4 * streak)
             + pow(smoothstep(.34, .8, feather), 1.5) * smoothstep(.04, .13, r) * smoothstep(.36, .2, r) * .8;

  float sf = smoothstep(.38, .70, clump) * .75 + pow(smoothstep(.46, .80, knots), 2.) * 1.3;
  float young = arm * (.16 + sf) * (.35 + 1.3 * smoothstep(.3, .7, patches)) * smoothstep(.2, .42, r);
  young += disc * smoothstep(.28, .55, r) * (.045 + .30 * smoothstep(.52, .78, clump) * smoothstep(.42, .7, patches));

  // Small nebulae: jittered cells along the arms.
  float hii = 0.;
  for (int k = 0; k < 2; k++) {
    float f = k == 0 ? 36. : 62.;
    vec2 g = wp * f, id = floor(g);
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 c = id + vec2(x, y); vec2 h = hash22(c + float(k) * 71.);
      float keep = step(.80, hash12(c * 1.7 + 3.));
      vec2 dd = g - c - h;
      hii += keep * exp(-dot(dd, dd) * (16. + 40. * h.x)) * (.5 + h.y);
    }
  }
  hii *= smoothstep(.22, .7, arm) * smoothstep(.24, .4, r) * (.35 + 1.4 * knots);
  gl_FragColor = sqrt(clamp(vec4(old, dust * .5, young * .6, hii), 0., 1.));
}`;

/** Decodes the baked map; q is a position in galaxy units. */
const SAMPLE = /* glsl */ `
uniform sampler2D uMap;
vec4 disc(vec3 q){
  vec2 u = q.xz / ${(DISC * MAP_SPAN).toFixed(1)} * .5 + .5;
  vec4 m = texture2D(uMap, u); m *= m;
  return m * vec4(1., 2., 1.667, 1.);
}
vec4 discLod(vec3 q, float l){
  vec2 u = q.xz / ${(DISC * MAP_SPAN).toFixed(1)} * .5 + .5;
  vec4 m = textureLod(uMap, u, l); m *= m;
  return m * vec4(1., 2., 1.667, 1.);
}`;

// Marches each view ray through the disc: glow is emitted, dust absorbs it and
// reddens it. Output is light plus how much of the background still gets through.
export const VOLUME_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform vec3 uCam;
uniform mat3 uRay;                  // columns: right, up, forward, scaled to the lens
uniform vec2 uShift;
uniform float uGain, uSteps, uSeed;
${NOISE}
${SAMPLE}
const vec3 WARM = vec3(1., .68, .43), COOL = vec3(.42, .60, 1.), PINK = vec3(1., .22, .42), CORE = vec3(1., .78, .52);
const vec3 KAPPA = vec3(.62, 1., 1.55);
void main(){
  vec2 n = vUv * 2. - 1. - uShift;
  vec3 rd = normalize(uRay * vec3(n, 1.));
  vec3 ro = uCam;
  // Clip to a flat cylinder round the disc.
  const float H = 7.5; const float R = ${(DISC * 1.12).toFixed(1)};
  float iy = 1. / (abs(rd.y) < 1e-5 ? 1e-5 : rd.y);
  float a = (-H - ro.y) * iy, b = (H - ro.y) * iy;
  float t0 = max(min(a, b), 0.), t1 = max(a, b);
  float A = dot(rd.xz, rd.xz), B = dot(ro.xz, rd.xz), C = dot(ro.xz, ro.xz) - R * R;
  float D = B * B - A * C;
  if (D <= 0. || t1 <= 0.) { gl_FragColor = vec4(0., 0., 0., 1.); return; }
  D = sqrt(D); t0 = max(t0, (-B - D) / A); t1 = min(t1, (-B + D) / A);
  if (t1 <= t0) { gl_FragColor = vec4(0., 0., 0., 1.); return; }

  float jitter = hash12(gl_FragCoord.xy + uSeed); // plain noise: an ordered pattern shows as weave edge-on
  vec3 L = vec3(0.), T = vec3(1.);
  // Samples crowd round the point where the ray crosses the thin dust layer.
  float mid = clamp(-ro.y * iy, t0, t1), before = mid - t0, after = t1 - mid;
  float share = pow(before, .4) / (pow(before, .4) + pow(after, .4) + 1e-6);
  // Rays that graze the disc stay in it for longer, so their samples spread out.
  float crowd = mix(1.35, 2.5, smoothstep(.06, .42, abs(rd.y)));
  float graze = 1. - smoothstep(.05, .35, abs(rd.y));
  float inside = max(t0 < .01 ? 1. : 0., graze), prev = t0;
  float steps = floor(uSteps * (1. + graze));
  for (float i = 0.; i < steps; i++) {
    float s = (i + 1.) / steps, v = s < share ? (share - s) / share : (s - share) / (1. - share);
    float edge = s < share ? mid - pow(v, crowd) * before : mid + pow(v, crowd) * after;
    float ds = edge - prev;
    if (ds <= 0.) continue;
    float t = prev + ds * fract(jitter + i * .618034); prev = edge;
    vec3 q = ro + rd * t;
    float ay = abs(q.y);
    // Bend the lookup with height, so the disc is not a set of straight columns.
    q.xz += ay * .55 * vec2(sin(q.y * 2.3 + q.z * .8), cos(q.y * 1.9 + q.x * .8));
    vec4 m = discLod(q, inside * clamp(log2(ds * 3.), 0., 5.));
    float rr = length(q.xz) / ${DISC.toFixed(1)};
    // Dust height varies, so lanes sit at different depths.
    float puff = m.g * 1.1 + .28;
    float dust = m.g * exp(-ay / (.34 * puff + .10)) * 3.4;
    float thin = exp(-ay / .5), thick = exp(-ay / (1.25 + 1.6 * exp(-rr * 7.)));
    // Bar and bulge: a real 3D ellipsoid.
    vec3 e = q / vec3(14.5, 3.2, 3.5);
    float bar = exp(-3.0 * sqrt(dot(e, e) + .004));
    float core = exp(-1.5 * length(q / vec3(1.25, .95, 1.05)));
    vec3 em = WARM * m.r * thick * .20
            + COOL * m.b * thin * 1.3
            + PINK * m.a * exp(-ay / .32) * 2.1
            + mix(WARM, CORE, bar) * bar * .85 + CORE * core * 1.5;
    em *= smoothstep(H, H * .45, ay);   // no hard lid on the volume
    L += T * em * ds;
    T *= exp(-dust * KAPPA * ds);
    if (T.r < .01) break;
  }
  vec3 c = 1. - exp(-L * uGain);
  c = pow(c, vec3(1. / 1.72));
  c = max(c - .035, 0.) * 1.036;
  c += (hash12(gl_FragCoord.xy + uSeed) - .5) / 255.;
  gl_FragColor = vec4(c, dot(T, vec3(.33)));
}`;

export const COMPOSITE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
void main(){ gl_FragColor = texture2D(uTex, vUv); }`;

// Real 3D stars. Size is in device pixels and never grows into a blob; stars
// behind dust are dimmed and reddened by the dust between them and the eye.
export const STARS_VERT = /* glsl */ `
attribute vec3 tint;
attribute float lum;
uniform vec3 uCamLocal;
uniform float uPx, uGain, uNear, uTime;
uniform vec2 uShift;
varying vec3 vColor;
${SAMPLE}
void main(){
  vec3 q = position;
  vec4 mv = modelViewMatrix * vec4(q, 1.);
  gl_Position = projectionMatrix * mv;
  float d = -mv.z;
  vec3 ray = uCamLocal - q;
  float dist = length(ray);
  // March the thin dust layer from the star toward the eye.
  vec3 dir = ray / dist;
  float reach = min(dist, 1.6 / max(abs(dir.y), .06));
  float tau = 0.;
  for (int i = 0; i < 5; i++) {
    vec3 s = q + dir * reach * (float(i) + .5) / 5.;
    float g = discLod(s, 1.).g;
    tau += g * exp(-abs(s.y) / (.34 * (g * 1.1 + .28) + .10)) * 3.4;
  }
  tau *= reach / 5.;
  vec3 ext = exp(-tau * vec3(.62, 1., 1.55) * .9);
  // Brightness follows distance, held inside a range a screen can show.
  float near = clamp(uNear / dist, .35, 9.);
  float flux = lum * near * uGain;
  float size = clamp(.85 + 1.25 * sqrt(flux), .9, 3.4) * uPx;
  float twinkle = 1. + .10 * sin(uTime * (1.2 + fract(lum * 91.7) * 2.) + q.x * 40.) * step(1.4, lum);
  vColor = tint * ext * min(flux, 1.5) * twinkle * smoothstep(.0008, .004, dist);
  gl_PointSize = max(size, 1.5);
}`;

export const STARS_FRAG = /* glsl */ `
precision mediump float;
varying vec3 vColor;
void main(){
  vec2 c = gl_PointCoord * 2. - 1.;
  float r = dot(c, c);
  if (r > 1.) discard;
  gl_FragColor = vec4(vColor * exp(-r * 2.4), 1.);
}`;

// Bright project stars: a hard point with thin diffraction spikes.
export const BEACON_VERT = /* glsl */ `
attribute vec3 tint;
attribute float glow;
uniform float uPx;
varying vec3 vTint; varying float vGlow;
void main(){
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  gl_PointSize = 74. * uPx; vTint = tint; vGlow = glow;
}`;

export const BEACON_FRAG = /* glsl */ `
precision highp float;
varying vec3 vTint; varying float vGlow;
void main(){
  vec2 c = gl_PointCoord * 2. - 1.;
  float r = length(c);
  float core = exp(-pow(r * 26., 2.) * .55);
  float halo = .030 / (r * r * 26. + .05) * smoothstep(1., .1, r);
  float spike = (exp(-abs(c.x) * 95.) * exp(-abs(c.y) * 5.) + exp(-abs(c.y) * 95.) * exp(-abs(c.x) * 5.)) * smoothstep(1., .5, r);
  vec3 col = vec3(1.) * core * 1.6 + vTint * (halo * .55 + spike * .75);
  gl_FragColor = vec4(col * vGlow, 1.);
}`;