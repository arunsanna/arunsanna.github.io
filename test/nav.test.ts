// Guards the width where the desktop menu gives way to the hamburger. The bar
// does not wrap, so a new link or a lower breakpoint silently overflows it.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { NAV } from "../src/data/content.ts";

// Measured in Chrome with the web fonts loaded, for exactly these labels: 934px
// leaves 16px either side of the links, plus 17px for a classic scrollbar, which
// media queries count as part of the width. Re-measure when a label changes.
const MEASURED_LABELS = "Work Projects Research Writing Thoughts Speaking About";
const MIN_DESKTOP_WIDTH = 951;

test("desktop menu only shows at widths where every link fits", () => {
  assert.equal(NAV.map((l) => l.label).join(" "), MEASURED_LABELS, "re-measure the menu width");
  const nav = fs.readFileSync(path.join(process.cwd(), "src/components/Nav.astro"), "utf8");
  const hamburgerMax = Number(nav.match(/@media \(max-width: (\d+)px\)/)?.[1]);
  assert.ok(hamburgerMax + 1 >= MIN_DESKTOP_WIDTH, `desktop menu starts at ${hamburgerMax + 1}px`);
});
