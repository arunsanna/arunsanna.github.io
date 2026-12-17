// Short-form "thoughts" (100–400 words) live as markdown under
// src/content/thoughts/<slug>.md and are loaded with import.meta.glob, the same
// way the writing pages load src/content/writing. This module is the pure half:
// it validates the frontmatter contract and orders the list, so it is
// unit-testable without Astro.
//
// Frontmatter contract (exact):
//   title:   string
//   date:    YYYY-MM-DD
//   genre:   lowercase-hyphen slug (leadership, engineering, ai, career,
//            field-notes, or a new one)
//   summary: one sentence
//   tags:    optional list of strings
// Any other key fails the build, so private drafting fields never ship.

export interface Thought {
  slug: string;
  title: string;
  date: string;
  genre: string;
  summary: string;
  tags: string[];
}

/** A module as returned by import.meta.glob for a markdown file. */
export interface ThoughtModule {
  frontmatter?: Record<string, unknown>;
  Content?: unknown;
}

export const ALLOWED_KEYS = ["title", "date", "genre", "summary", "tags"] as const;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const GENRE_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** "../../content/thoughts/my-take.md" → "my-take" */
export function slugFromPath(path: string): string {
  const file = path.split("/").pop() ?? path;
  return file.replace(/\.md$/, "");
}

function normalizeDate(value: unknown): string | undefined {
  // YAML parses an unquoted 2026-12-16 as a Date (which may not pass
  // `instanceof Date` across module realms, so duck-type it), or the build may
  // hand it over as a midnight ISO timestamp. A quoted date stays a string.
  if (value && typeof (value as Date).toISOString === "function") {
    const time = (value as Date).getTime?.();
    if (typeof time === "number" && !Number.isNaN(time)) {
      value = (value as Date).toISOString();
    }
  }
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T00:00:00(\.000)?Z$/.test(value)) {
    value = value.slice(0, 10);
  }
  if (typeof value === "string" && DATE_RE.test(value)) {
    const parsed = new Date(value + "T00:00:00Z");
    if (!Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value)) {
      return value;
    }
  }
  return undefined;
}

const nonEmpty = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";

/** Validate one thought's frontmatter; throws with the file path on any breach. */
export function parseThought(path: string, frontmatter: Record<string, unknown> = {}): Thought {
  const fail = (msg: string): never => {
    throw new Error(`Invalid thought frontmatter in ${path}: ${msg}`);
  };

  const extra = Object.keys(frontmatter).filter(
    (k) => !(ALLOWED_KEYS as readonly string[]).includes(k),
  );
  if (extra.length) fail(`unexpected key(s) ${extra.join(", ")}`);

  const { title, date, genre, summary, tags } = frontmatter;
  if (!nonEmpty(title)) fail("title must be a non-empty string");
  const day = normalizeDate(date);
  if (!day) fail("date must be YYYY-MM-DD");
  if (typeof genre !== "string" || !GENRE_RE.test(genre)) {
    fail("genre must be a lowercase-hyphen slug");
  }
  if (!nonEmpty(summary)) fail("summary must be a non-empty string");
  if (tags !== undefined && tags !== null) {
    if (!Array.isArray(tags) || !tags.every(nonEmpty)) {
      fail("tags must be a list of strings");
    }
  }

  return {
    slug: slugFromPath(path),
    title: (title as string).trim(),
    date: day as string,
    genre: genre as string,
    summary: (summary as string).trim(),
    tags: Array.isArray(tags) ? (tags as string[]).map((t) => t.trim()) : [],
  };
}

/** Validate every glob entry and return thoughts newest first (ties by title). */
export function loadThoughts(modules: Record<string, ThoughtModule>): Thought[] {
  return Object.entries(modules)
    .map(([path, mod]) => parseThought(path, mod.frontmatter))
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}
