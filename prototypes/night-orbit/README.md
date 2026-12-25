# Night Orbit prototype

A local design prototype: a real-time 3D galaxy whose project stars open into working star systems. It is separate from the live site and is not published anywhere.

## Run it

Needs Node 22.18 or later.

    cd prototypes/night-orbit
    npm ci
    npm run dev

Open http://127.0.0.1:5199.

| Command | What it does |
| --- | --- |
| `npm run build && npm run preview` | Builds for production and serves it on the same port |
| `npm run check` | Type check, then compares every claim with the site's data files |
| `npm run test:behaviour` | Drives the running page in Chrome: flights, orbits, keyboard, touch, fallbacks |
| `node scripts/capture-evidence.mjs` | Renews the pictures and frame rates in `evidence/` |

## Move around

- Drag to turn the view, scroll or pinch to move closer. Arrow keys and + and - do the same.
- Pick a star, then enter it. Pick a planet to open its panel. Escape goes back one level.
- Quick view shows the same facts as an ordinary page.
- `?tier=0` to `?tier=4` fixes the quality level. Without it the page starts high and lowers itself when frames are slow.

## How it is built

- **Galaxy:** a shader draws the disc map once. A second shader marches rays through a volume built from it, with light, dust and thickness. 520,000 star points (260,000 on phones) are placed from the same map in a worker.
- **Systems:** each planet follows its own tilted ellipse. Its year follows Kepler's third law, with time sped up. Sizes and distances are not to scale.
- **Facts:** `src/data.ts` holds the words. Each planet names the site data file and the exact text behind it.

## Sources and licences

| Item | Source | Licence |
| --- | --- | --- |
| Planet, cloud, night light and ring maps in `public/textures/solarsystemscope/` | [Solar System Scope](https://www.solarsystemscope.com/textures/), based on NASA elevation and imagery data | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), as stated on that page |
| `public/quick-band.webp` | Rendered from this prototype by `scripts/make-band.mjs` | Our own |
| Galaxy, star surfaces and glow | Shaders in `src/shaders/` | Our own |
| Outfit typeface | `@fontsource-variable/outfit` | SIL Open Font License 1.1 |
| Icons in `src/html.ts` | [Lucide](https://lucide.dev/license) | ISC |
| three.js | `three` | MIT |

The licence on the Solar System Scope page was checked on 24 December 2026. The maps were resized and converted to WebP by `scripts/make-textures.mjs`; running it on fresh downloads gave identical files. Some are recoloured in the shader. No 3D models are used.

**Before any public use:** CC BY 4.0 needs a visible credit on the page, for example "Planet maps: Solar System Scope, CC BY 4.0".
