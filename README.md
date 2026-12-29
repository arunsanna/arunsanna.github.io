# arunsanna.com (`arunsanna.github.io`)

Personal website and technical portfolio for **Arun Sanna** — Enterprise AI Architect & Security Researcher — built with **Astro 5** static generation and served by **Fastify 5** with strict CSP headers (`script-src 'self'`), Brotli/Gzip compression, and k3s deployment manifests.

- **Live site:** [https://arunsanna.com](https://arunsanna.com)
- **AI-crawler summary:** [`/llms.txt`](public/llms.txt)
- **Contact:** [arun.sanna@ieee.org](mailto:arun.sanna@ieee.org) · [GitHub](https://github.com/arunsanna) · [LinkedIn](https://linkedin.com/in/arunsanna) · [Google Scholar](https://scholar.google.com/citations?user=PPqmZPYAAAAJ&hl=en) · [ORCID](https://orcid.org/0009-0003-5131-2688)

## Highlights

- **v4 "Operator" Design System**: Neutral graphite-black dark default and high-contrast Light Operator theme (`:root[data-theme="light"]`) with a CSP-safe pre-paint theme initializer (`public/scripts/theme-init.js`), `Hanken Grotesk` + `JetBrains Mono` typography, and 2px vendor accent tokens.
- **Scalable Credentials Hub (`src/data/certifications.ts`)**: Flagship 7 spotlight row, 11 active credentials across 6 cloud/AI/data vendors (with explicit `verificationStatus: 'confirmed' | 'pending'`), interactive domain/vendor/search/sort/Grid-vs-Vendor explorer, collapsible Early-Career Archive drawer, and a 10-card Memberships & Peer Service strip.
- **Publications & Research (`src/data/publications.ts`)**: Dedicated peer-reviewed publications section (ACSAC 2026 Best Case Studies Presentation Award for *AgentMesh*, IEEE CLOUD 2026, `arXiv:2511.19874` / JCSTS), Google Scholar & ORCID links, and active research threads (`R01`–`R04`).
- **Structured Data & SEO**: Per-page JSON-LD `@graph` (`WebSite`, `Person` with GitHub/LinkedIn/Scholar/ORCID `sameAs`, `WebPage`, `BreadcrumbList`, and detail-page entities), `public/llms.txt`, `public/robots.txt`, and `public/sitemap.xml`.
- **Security & Performance**: Fastify server (`server.mjs`) with strict `Content-Security-Policy` (`script-src 'self'`, zero executable inline scripts), `HSTS`, immutable asset caching for `/_astro/*`, and `sharp`-optimized WebP images.

## Project Structure

```text
arunsanna.github.io/
├── astro.config.mjs          # Astro static site configuration
├── server.mjs                # Fastify 5 static + API server (/healthz, /api/status, /api/projects)
├── AGENTS.md                 # Repository agent & project pointers
├── src/
│   ├── layouts/Base.astro    # Shared document shell, JSON-LD @graph, CSP-safe scripts
│   ├── scripts/site.js       # Theme toggle, nav, scroll reveal, projects & credentials hub explorer (bundled & minified)
│   ├── styles/global.css     # v4 Operator tokens (dark, light, vendor accents, a11y)
│   ├── lib/
│   │   ├── hierarchy.ts      # Canonical path normalization & breadcrumb resolution
│   │   └── structured-data.ts# Pure JSON-LD @graph builders
│   ├── data/
│   │   ├── site.ts           # Canonical brand, contact, Scholar/ORCID, mission constants
│   │   ├── content.ts        # Navigation, marquee, writing index, recognition, awards, research threads
│   │   ├── certifications.ts # Flagship/Active/Archive certifications & Memberships/Peer Service
│   │   ├── publications.ts   # Peer-reviewed papers & academic profiles
│   │   ├── projects.ts       # Typed accessors over assets/projects.json
│   │   └── skills.json       # Capability matrix
│   ├── content/writing/      # Markdown technical articles
│   ├── components/           # Astro UI sections (Hero, Nav, Certifications, Research, Experience, Awards, etc.)
│   └── pages/                # Multi-page routes (/, /about, /research, /work, /projects, /writing, /speaking)
├── public/
│   ├── scripts/theme-init.js # Synchronous pre-paint theme script (CSP-safe)
│   ├── site.webmanifest      # Web app manifest (icons from scripts/gen-assets.mjs)
│   ├── llms.txt              # Machine-readable summary for AI crawlers
│   ├── robots.txt            # Crawler directives
│   └── sitemap.xml           # Site route index
├── assets/                   # Source imagery and projects.json
├── test/                     # Node native TypeScript unit tests
├── scripts/                  # Asset generation, smoke test, and Forge release scripts
└── deploy/                   # Kubernetes / k3s deployment manifests
```

## Development

Requires **Node.js >= 20**.

```bash
npm ci
npm run dev       # Start Astro dev server
```

### Verification Commands

```bash
npm run check     # Astro type-checking + server.mjs syntax check
npm test          # Run Node unit test suite (test/**/*.test.ts)
npm run build     # Build static output into dist/
npm run smoke     # Smoke-test built routes and compression via Fastify
```

## Content Updates

- **Brand, contact & social links**: `src/data/site.ts`
- **Certifications, memberships & peer service**: `src/data/certifications.ts` (add `issued` and `verifyUrl` only when confirmed)
- **Published papers**: `src/data/publications.ts`
- **Awards, recognition, engagements & research threads**: `src/data/content.ts`
- **Projects & case studies**: `assets/projects.json`
- **Technical writing**: `src/content/writing/*.md` and `POSTS` in `src/data/content.ts`
- **AI-crawler summary**: `public/llms.txt`

## Deployment

### ArunLabs Forge / k3s

See [`docs/forge-migration.md`](docs/forge-migration.md). Release builds run on the x86_64 Forge host via:

```bash
scripts/release-forge-private.sh
```

The script syncs source to Forge, builds and pushes the container image, applies k3s manifests, and pins the deployment by digest.

### Local Production Preview

```bash
npm run build
npm start         # Serves dist/ on http://localhost:8080 via Fastify
```
