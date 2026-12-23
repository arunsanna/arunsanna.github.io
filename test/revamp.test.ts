import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  ACTIVE_CERTIFICATIONS,
  ACTIVE_VENDORS,
  ARCHIVE_CERTIFICATIONS,
  CERT_DOMAINS,
  CERT_STATS,
  CERTIFICATIONS,
  FLAGSHIP_CERTIFICATIONS,
  MEMBERSHIPS_AND_SERVICE,
  VENDOR_META,
  certSearchHaystack,
} from "../src/data/certifications.ts";
import { PUBLICATIONS, RESEARCH_PROFILES } from "../src/data/publications.ts";
import { SITE } from "../src/data/site.ts";
import { AWARDS, MARQUEE, RECOGNITION } from "../src/data/content.ts";

// Only dates Arun has explicitly confirmed may be published (#28 / #33 / #37).
const CONFIRMED_ISSUED_DATES: Record<string, string> = {
  "gcp-pmle": "Dec 18, 2026",
};

test("Flagship 7 certifications match the coordinated spotlight set", () => {
  assert.equal(FLAGSHIP_CERTIFICATIONS.length, 7);
  assert.deepEqual(
    FLAGSHIP_CERTIFICATIONS.map((c) => c.id),
    [
      "gcp-pca",
      "gcp-pmle",
      "aws-sap",
      "azure-sae",
      "claude-architect-pro",
      "cncf-cka",
      "nvidia-ai-infra",
    ],
  );
});

test("Active certifications include Palantir Certified Foundry Expert and all 10 are confirmed", () => {
  assert.equal(ACTIVE_CERTIFICATIONS.length, 10);
  const palantir = ACTIVE_CERTIFICATIONS.find(
    (c) => c.id === "palantir-foundry-expert",
  );
  assert.ok(palantir, "Palantir Certified Foundry Expert must be active");
  if (!palantir) return;
  assert.equal(palantir.title, "Palantir Certified Foundry Expert");

  for (const id of ["gcp-pmle", "claude-architect-pro", "aws-cloudops-assoc"]) {
    const cert = ACTIVE_CERTIFICATIONS.find((c) => c.id === id);
    assert.ok(cert, `${id} must be active`);
    assert.equal(cert?.verificationStatus, "confirmed", `${id} must be confirmed`);
  }

  const pending = ACTIVE_CERTIFICATIONS.filter(
    (c) => c.verificationStatus === "pending",
  );
  assert.equal(pending.length, 0, "Zero active certifications should be pending");

  for (const cert of ACTIVE_CERTIFICATIONS) {
    assert.equal(
      cert.verificationStatus,
      "confirmed",
      `Active cert ${cert.id} must have verificationStatus "confirmed"`,
    );
    assert.equal(
      cert.issued,
      CONFIRMED_ISSUED_DATES[cert.id],
      `Do not invent unconfirmed dates (${cert.id})`,
    );
    assert.equal(cert.verifyUrl, undefined, "Do not invent unconfirmed verify URLs");
  }
});

test("Google Cloud Professional Machine Learning Engineer is a confirmed flagship with no fabricated verify link", () => {
  const pmle = CERTIFICATIONS.find((c) => c.id === "gcp-pmle");
  assert.ok(pmle, "PMLE must exist in CERTIFICATIONS");
  if (!pmle) return;
  assert.equal(pmle.title, "Google Cloud Professional Machine Learning Engineer");
  assert.equal(pmle.provider, "Google Cloud");
  assert.equal(pmle.vendor, "gcp");
  assert.equal(VENDOR_META[pmle.vendor].label, "Google Cloud");
  assert.equal(pmle.tier, "flagship");
  assert.equal(pmle.issued, "Dec 18, 2026");
  assert.equal(pmle.verificationStatus, "confirmed");
  assert.equal(pmle.verifyUrl, undefined);
  assert.ok(!("credentialId" in pmle), "No fabricated credential ID");
  assert.ok(pmle.domains.includes("ai"));

  // Placed alongside Google Cloud Professional Cloud Architect.
  const ids = FLAGSHIP_CERTIFICATIONS.map((c) => c.id);
  assert.equal(ids.indexOf("gcp-pmle"), ids.indexOf("gcp-pca") + 1);
});

test("PMLE is found by AI domain filter, Google Cloud vendor filter, and search", () => {
  const aiDomain = CERT_DOMAINS.find((d) => d.id === "ai");
  assert.equal(aiDomain?.label, "AI & Data");

  const byAi = ACTIVE_CERTIFICATIONS.filter((c) => c.domains.includes("ai"));
  assert.ok(byAi.some((c) => c.id === "gcp-pmle"));

  const byGcp = ACTIVE_CERTIFICATIONS.filter((c) => c.vendor === "gcp");
  assert.deepEqual(byGcp.map((c) => c.id), ["gcp-pca", "gcp-pmle"]);
  assert.equal(ACTIVE_VENDORS.find((v) => v.id === "gcp")?.count, 2);

  for (const q of ["machine learning", "ml", "google cloud", "gcp"]) {
    const hits = ACTIVE_CERTIFICATIONS.filter((c) => certSearchHaystack(c).includes(q));
    assert.ok(hits.some((c) => c.id === "gcp-pmle"), `search "${q}" must find PMLE`);
  }
});

test("Certification counts are 10 active / 7 flagship everywhere they are hardcoded", () => {
  assert.equal(CERT_STATS.activeCount, 10);
  assert.equal(CERT_STATS.flagshipCount, 7);
  assert.equal(CERT_STATS.vendorCount, 7);

  const read = (...p: string[]) => fs.readFileSync(path.join(process.cwd(), ...p), "utf8");
  const llmsTxt = read("public", "llms.txt");
  assert.match(llmsTxt, /## Active Certifications \(10 Active · 7 Vendors\)/);
  assert.match(llmsTxt, /### Flagship 7/);
  assert.match(
    llmsTxt,
    /Google Cloud Professional Machine Learning Engineer — earned Dec 18, 2026 \(confirmed\)/,
  );
  assert.match(
    llmsTxt,
    /Claude Certified Architect – Professional — Anthropic \(confirmed\)/,
  );
  assert.match(
    llmsTxt,
    /AWS Certified CloudOps Engineer – Associate \(confirmed\)/,
  );
  assert.doesNotMatch(llmsTxt, /verification pending/i);
  assert.doesNotMatch(llmsTxt, /\b9 Active\b|Flagship 6/);

  const siteJs = read("src", "scripts", "site.js");
  assert.match(siteJs, /10 active certs across/);
  assert.doesNotMatch(siteJs, /\b9 active certs\b/);
});

test("Web app manifest matches site copy and theme, and its icons have their declared sizes", () => {
  const read = (...p: string[]) => fs.readFileSync(path.join(process.cwd(), ...p));
  const manifest = JSON.parse(read("public", "site.webmanifest").toString("utf8"));
  const base = read("src", "layouts", "Base.astro").toString("utf8");

  assert.match(base, /<link rel="manifest" href="\/site\.webmanifest" \/>/);
  assert.equal(manifest.name, `${SITE.name} — ${SITE.tagline}`);
  assert.equal(manifest.short_name, SITE.name);
  assert.equal(manifest.description, SITE.description);
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.scope, "/");
  assert.ok(base.includes(`<meta name="theme-color" content="${manifest.theme_color}" />`));
  assert.equal(manifest.background_color, manifest.theme_color);

  assert.deepEqual(
    manifest.icons.map((i: { sizes: string }) => i.sizes),
    ["192x192", "512x512"],
  );
  for (const icon of manifest.icons) {
    const png = read("public", icon.src);
    assert.equal(png.toString("latin1", 1, 4), "PNG", `${icon.src} must be a PNG`);
    // Width and height are the first two fields of the PNG IHDR chunk.
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, icon.sizes);
  }
});

test("Early-career archive credentials never carry a verified status", () => {
  assert.equal(ARCHIVE_CERTIFICATIONS.length, 4);
  for (const cert of ARCHIVE_CERTIFICATIONS) {
    assert.equal(cert.verificationStatus, undefined);
  }
});

test("WWW 2027 peer service uses reviewer wording without claiming completed reviews", () => {
  const www = MEMBERSHIPS_AND_SERVICE.find((m) => m.id === "www-2027-reviewer");
  assert.ok(www);
  if (!www) return;
  assert.match(www.detail, /Reviewer/i);
  assert.doesNotMatch(www.detail, /completed/i);
});

test("ACM TAISAP peer service uses reviewer wording without claiming completed reviews", () => {
  const taisap = MEMBERSHIPS_AND_SERVICE.find((m) => m.id === "acm-taisap-reviewer");
  assert.ok(taisap);
  if (!taisap) return;
  assert.match(taisap.detail, /Reviewer/i);
  assert.doesNotMatch(taisap.detail, /completed/i);
});

test("Published papers preserve exact 3-paper order and sole-author AgentMesh award", () => {
  assert.equal(PUBLICATIONS.length, 3);
  assert.equal(
    PUBLICATIONS[0].title,
    "AgentMesh: An OPA Policy Proxy for MCP Agent Traffic",
  );
  assert.equal(PUBLICATIONS[0].soleAuthor, true);
  assert.match(PUBLICATIONS[0].award ?? "", /Best Case Studies Presentation Award/);

  assert.equal(
    PUBLICATIONS[1].title,
    "Detecting False Assurance in Cloud Control Inheritance Using a Federated Compliance Integrity Graph",
  );
  assert.equal(PUBLICATIONS[1].soleAuthor, true);

  assert.equal(
    PUBLICATIONS[2].title,
    "Cross-LLM Generalization of Behavioral Backdoor Detection in AI Agent Supply Chains",
  );
  assert.equal(PUBLICATIONS[2].url, "https://arxiv.org/abs/2511.19874");

  assert.equal(RESEARCH_PROFILES.length, 2);
});

test("Canonical contact uses IEEE email and exposes Scholar and ORCID", () => {
  assert.equal(SITE.email, "arun.sanna@ieee.org");
  assert.equal(
    SITE.social.scholar,
    "https://scholar.google.com/citations?user=PPqmZPYAAAAJ&hl=en",
  );
  assert.equal(SITE.social.orcid, "https://orcid.org/0009-0003-5131-2688");
});

test("Awards lead with ACSAC 2026 and include ACT-IAC 2026", () => {
  assert.match(AWARDS[0].title, /Best Case Studies Presentation Award/);
  assert.ok(AWARDS.some((a) => /ACT-IAC/i.test(a.title)));
});

test("Roles-only scrub: zero legacy employer names or contract dollar figures across data and llms.txt", () => {
  const forbidden = /VivSoft|Precise Software|Hitachi Vantara|REAN Cloud|\$44M|\$15\.6M|arun\.sanna@outlook\.com/i;
  const serialized = JSON.stringify({
    SITE,
    MARQUEE,
    RECOGNITION,
    AWARDS,
  });
  assert.doesNotMatch(serialized, forbidden);

  const llmsTxt = fs.readFileSync(
    path.join(process.cwd(), "public", "llms.txt"),
    "utf8",
  );
  assert.doesNotMatch(llmsTxt, forbidden);
});
