// Runs the real src/scripts/site.js against a minimal page: only the browser's
// layout and IntersectionObserver are simulated, using their documented rules.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const SITE_JS = fs.readFileSync(
  path.join(process.cwd(), "src/scripts/site.js"),
  "utf8",
);

class FakeElement {
  classes = new Set<string>();
  dataset: Record<string, string> = {};
  classList = {
    add: (name: string) => void this.classes.add(name),
    contains: (name: string) => this.classes.has(name),
  };
  top: number;
  height: number;
  constructor(top = 0, height = 0) {
    this.top = top;
    this.height = height;
  }
}

type Entry = { target: FakeElement; isIntersecting: boolean };
type Options = { rootMargin?: string; threshold?: number };

function loadPage(
  sections: FakeElement[],
  { viewportHeight = 844, reducedMotion = false } = {},
) {
  const root = new FakeElement();
  const observers: { check: (scrollY: number) => void }[] = [];

  class IntersectionObserver {
    targets = new Set<FakeElement>();
    callback: (entries: Entry[]) => void;
    threshold: number;
    bottomMargin: number;
    constructor(callback: (entries: Entry[]) => void, options: Options = {}) {
      this.callback = callback;
      this.threshold = options.threshold ?? 0;
      const bottom = (options.rootMargin ?? "0px 0px 0px 0px").split(" ")[2];
      this.bottomMargin = bottom.endsWith("%")
        ? (parseFloat(bottom) / 100) * viewportHeight
        : parseFloat(bottom);
      observers.push(this);
    }
    observe(el: FakeElement) {
      this.targets.add(el);
    }
    unobserve(el: FakeElement) {
      this.targets.delete(el);
    }
    check(scrollY: number) {
      const rootBottom = scrollY + viewportHeight + this.bottomMargin;
      const entries = [...this.targets].map((target) => {
        const overlap =
          Math.min(target.top + target.height, rootBottom) -
          Math.max(target.top, scrollY);
        return {
          target,
          isIntersecting:
            overlap >= 0 && overlap / target.height >= this.threshold,
        };
      });
      this.callback(entries);
    }
  }

  const document = {
    documentElement: root,
    querySelector: () => null,
    querySelectorAll: (selector: string) =>
      selector === "[data-reveal]" ? sections : [],
    addEventListener: () => {},
  };
  const window = {
    scrollY: 0,
    IntersectionObserver,
    matchMedia: () => ({ matches: reducedMotion }),
    addEventListener: () => {},
  };
  vm.runInNewContext(SITE_JS, { window, document, IntersectionObserver });

  return {
    root,
    scrollTo: (y: number) => observers.forEach((o) => o.check(y)),
  };
}

test("a section far taller than a phone screen is revealed when scrolled to", () => {
  // /about certifications at 390x844: 7321px tall, so at most 10.6% is on screen.
  const certifications = new FakeElement(2000, 7321);
  const page = loadPage([certifications]);

  page.scrollTo(0);
  assert.ok(page.root.classes.has("reveal-ready"));
  assert.ok(
    !certifications.classes.has("is-visible"),
    "must stay hidden until scrolled to, so the fade-in still plays",
  );

  for (let y = 0; y <= 9000; y += 200) page.scrollTo(y);
  assert.ok(certifications.classes.has("is-visible"));
});

test("a section is not revealed while only inside the bottom 8% of the screen", () => {
  const section = new FakeElement(1000, 400);
  const page = loadPage([section]);

  page.scrollTo(200); // 44px on screen, inside the 67px bottom margin
  assert.ok(!section.classes.has("is-visible"));

  page.scrollTo(300);
  assert.ok(section.classes.has("is-visible"));
});

test("reduced motion never hides sections", () => {
  const page = loadPage([new FakeElement(2000, 7321)], { reducedMotion: true });
  assert.ok(!page.root.classes.has("reveal-ready"));
});
