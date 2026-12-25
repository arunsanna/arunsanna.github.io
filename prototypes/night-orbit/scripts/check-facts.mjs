// Checks every claim in src/data.ts against the site's own data files.
// Usage: npm run check
import { readFile } from "node:fs/promises";
import { EMAIL, LINKS, PAPERS, PROJECTS, RECOGNITION, STATS } from "../src/data.ts";

const root = new URL("../../../", import.meta.url);
const files = Object.fromEntries(await Promise.all(
  ["assets/projects.json", "src/data/content.ts", "src/data/site.ts", "src/data/publications.ts", "src/data/certifications.ts"]
    .map(async (f) => [f, await readFile(new URL(f, root), "utf8")]),
));
const all = Object.values(files).join("\n");
const { PUBLICATIONS } = await import(new URL("src/data/publications.ts", root));
const { ACTIVE_CERTIFICATIONS } = await import(new URL("src/data/certifications.ts", root));
const problems = [];
const need = (ok, message) => { if (!ok) problems.push(message); };

let proofs = 0;
for (const project of PROJECTS) {
  for (const planet of project.planets) {
    const where = `${project.id}/${planet.id}`;
    need(planet.proof.length > 0, `${where} has no proof`);
    for (const p of planet.proof) { proofs++; need(files[p.file].includes(p.text), `${where}: "${p.text}" is not in ${p.file}`); }
    for (const tag of planet.tags) need(all.includes(`"${tag}"`) || all.includes(tag), `${where}: tag "${tag}" is not in the data files`);
  }
  const words = JSON.stringify({ ...project, story: "", at: 0, star: 0, planets: project.planets.map(({ value, label, title, text }) => ({ value, label, title, text })) });
  for (const [number] of words.matchAll(/\d[\d,.]*\d|\d/g)) need(all.includes(number), `${project.id}: number ${number} is not in the data files`);
}
need(STATS.find((s) => s.label.includes("papers")).value === String(PUBLICATIONS.length), "paper count differs from publications.ts");
need(STATS.find((s) => s.label.includes("cert")).value === String(ACTIVE_CERTIFICATIONS.length), `certification count is ${ACTIVE_CERTIFICATIONS.length} in certifications.ts`);
for (const s of STATS.filter((x) => !/papers|cert/.test(x.label))) need(all.includes(s.value), `stat ${s.value} is not in the data files`);
need(PAPERS.length === PUBLICATIONS.length, "paper list is incomplete");
for (const r of RECOGNITION) need(all.includes(r.title.split(",")[0]), `recognition "${r.title}" is not in the data files`);
for (const l of LINKS.profiles) need(all.includes(l.href), `link ${l.href} is not in the data files`);
need(all.includes(EMAIL), "email differs");

const page = JSON.stringify([PROJECTS.map((p) => ({ ...p, planets: p.planets.map(({ proof, ...x }) => x) })), STATS, PAPERS, RECOGNITION]);
need(!/\$\s?\d/.test(page), "a dollar figure is shown");

console.log(problems.length ? problems.join("\n") : `All ${proofs} proofs, tags, numbers and links match the site's data files.`);
process.exit(problems.length ? 1 : 0);
