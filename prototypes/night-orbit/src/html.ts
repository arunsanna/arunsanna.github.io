// Static HTML, written into the page at build time so it reads without any 3D.
import { EMAIL, LINKS, PAPERS, PROJECTS, RECOGNITION, STATS } from "./data";

const ICONS = {
  list: '<path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/>',
  orbit: '<path d="M20.341 6.484A10 10 0 0 1 10.266 21.85"/><path d="M3.659 17.516A10 10 0 0 1 13.74 2.152"/><circle cx="12" cy="12" r="3"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/>',
  right: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  left: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  rocket: '<path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09"/><path d="M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05"/>',
  mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
  turn: '<path d="m15.194 13.707 3.814 1.86-1.86 3.814"/><path d="M16.472 7.528A5 10 0 1 0 13 21.798"/><path d="M21.798 11A10 5 0 1 0 19 15.57"/>',
};
export const icon = (name: keyof typeof ICONS): string =>
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

export const tags = (list: string[]): string =>
  list.length ? `<ul class="tags" aria-label="Technology">${list.map((t) => `<li>${t}</li>`).join("")}</ul>` : "";

const pairs = (list: { title: string; venue: string }[]): string =>
  `<ul class="pairs">${list.map((x) => `<li><strong>${x.title}</strong><span>${x.venue}</span></li>`).join("")}</ul>`;

/** The order of the design's Quick view. */
const ORDER = ["platform-one", "allies-refuge", "cms-healthcare", "agentmesh", "enterprise-ai"];

function row(id: string): string {
  const p = PROJECTS.find((x) => x.id === id)!;
  return `<details class="row" id="quick-${p.id}">
  <summary>
    <span class="row-what"><strong>${p.name}</strong><span>${p.quick.what}</span></span>
    <span class="row-result"><b>${p.quick.value}</b><span>${p.quick.label}</span></span>
    ${icon("right")}
  </summary>
  <div class="row-more">
    <p>${p.blurb}</p>
    <dl>${p.planets.map((x) => `<div><dt><b>${x.value}</b> ${x.title}</dt><dd>${x.text}${x.tags.length ? ` <span class="with">${x.tags.join(", ")}</span>` : ""}</dd></div>`).join("")}</dl>
    <p class="row-links"><button type="button" class="button" data-enter="${p.id}">See it in the galaxy ${icon("orbit")}</button><a class="button" href="${p.story}">Read the full story ${icon("right")}</a></p>
  </div>
</details>`;
}

export const NAV = `<ul>${LINKS.nav.map((l) => `<li><a href="${l.href}">${l.label}</a></li>`).join("")}</ul>`;
export const STAT_LIST = STATS.map((s) => `<div><dd>${s.value}</dd><dt>${s.label}</dt></div>`).join("");

export const QUICK = `
<header class="quick-head">
  <div><h1 tabindex="-1" id="quick-title">The one-minute version</h1>
  <p>Enterprise AI architect and security researcher for federal and private-sector teams.</p>
  <p class="quick-note" id="quick-note" hidden></p></div>
  <img src="./quick-band.webp" width="832" height="256" alt="" />
</header>
<div class="quick-body">
  <section aria-label="Work">${ORDER.map(row).join("")}<dl class="stats quick-stats">${STAT_LIST}</dl></section>
  <aside class="panel">
    <h2>Peer-reviewed papers</h2>${pairs(PAPERS)}
    <h2>Recognition</h2>${pairs(RECOGNITION)}
    <a class="button gold" href="mailto:${EMAIL}">Email Arun ${icon("mail")}</a>
  </aside>
</div>
<footer class="quick-foot"><ul>${LINKS.profiles.map((l) => `<li><a href="${l.href}">${l.label}</a></li>`).join("")}</ul><a href="mailto:${EMAIL}">${EMAIL}</a>
<p>Planet maps: <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, resized and recoloured.</p></footer>`;

export const fill = (page: string): string =>
  page
    .replace("<!--nav-->", NAV)
    .replace("<!--stats-->", STAT_LIST)
    .replace("<!--quick-->", QUICK)
    .replace(/<!--icon:(\w+)-->/g, (_, name: string) => icon(name as keyof typeof ICONS));
