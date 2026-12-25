// Unit tests for the /thoughts frontmatter contract and ordering. See
// hierarchy.test.ts for the Node-version note.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  loadThoughts,
  parseThought,
  slugFromPath,
  ALLOWED_KEYS,
} from "../src/lib/thoughts.ts";

const base = {
  title: "Small teams ship",
  date: "2026-12-16",
  genre: "leadership",
  summary: "One sentence.",
};
const P = "../../content/thoughts/small-teams.md";

test("slugFromPath takes the file name without .md", () => {
  assert.equal(slugFromPath(P), "small-teams");
});

test("frontmatter contract is exactly title, date, genre, summary, tags", () => {
  assert.deepEqual([...ALLOWED_KEYS], ["title", "date", "genre", "summary", "tags"]);
});

test("parseThought accepts the contract with and without tags", () => {
  assert.deepEqual(parseThought(P, base), { slug: "small-teams", ...base, tags: [] });
  assert.deepEqual(parseThought(P, { ...base, tags: ["teams", "ai"] }).tags, ["teams", "ai"]);
});

test("parseThought normalizes a YAML Date to YYYY-MM-DD", () => {
  const t = parseThought(P, { ...base, date: new Date("2026-12-16T00:00:00Z") });
  assert.equal(t.date, "2026-12-16");
  const iso = parseThought(P, { ...base, date: "2026-12-16T00:00:00.000Z" });
  assert.equal(iso.date, "2026-12-16");
});

test("parseThought accepts new lowercase-hyphen genres", () => {
  assert.equal(parseThought(P, { ...base, genre: "field-notes" }).genre, "field-notes");
  assert.equal(parseThought(P, { ...base, genre: "open-source" }).genre, "open-source");
});

test("parseThought rejects missing or malformed fields", () => {
  for (const key of ["title", "date", "genre", "summary"]) {
    const fm: Record<string, unknown> = { ...base };
    delete fm[key];
    assert.throws(() => parseThought(P, fm), new RegExp(key), `missing ${key}`);
  }
  assert.throws(() => parseThought(P, { ...base, date: "16/12/2026" }), /date/);
  assert.throws(() => parseThought(P, { ...base, date: "2026-02-30" }), /date/);
  assert.throws(() => parseThought(P, { ...base, genre: "Field Notes" }), /genre/);
  assert.throws(() => parseThought(P, { ...base, tags: "ai" }), /tags/);
});

test("parseThought rejects keys outside the contract (no private fields ship)", () => {
  assert.throws(
    () => parseThought(P, { ...base, status: "approved", meeting_ids: ["x"] }),
    /unexpected key\(s\) status, meeting_ids/,
  );
});

test("loadThoughts orders newest first and handles an empty directory", () => {
  assert.deepEqual(loadThoughts({}), []);
  const list = loadThoughts({
    "../../content/thoughts/a.md": { frontmatter: { ...base, title: "A", date: "2026-10-01" } },
    "../../content/thoughts/b.md": { frontmatter: { ...base, title: "B", date: "2026-12-01" } },
    "../../content/thoughts/c.md": { frontmatter: { ...base, title: "C", date: "2026-11-01" } },
  });
  assert.deepEqual(list.map((t) => t.slug), ["b", "c", "a"]);
});
