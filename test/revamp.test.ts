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
import {
  AWARDS,
  ENGAGEMENTS,
  MARQUEE,
  POSTS,
  RECOGNITION,
  TALKS,
  TRADE_PUBLICATIONS,
} from "../src/data/content.ts";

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

test("Palantir is absent from certifications, llms.txt, and site.js", () => {
  assert.doesNotMatch(JSON.stringify({ CERTIFICATIONS, VENDOR_META }), /palantir/i);
  for (const file of ["src/data/certifications.ts", "public/llms.txt", "src/scripts/site.js"]) {
    assert.doesNotMatch(fs.readFileSync(path.join(process.cwd(), file), "utf8"), /palantir/i, file);
  }
});

test("All 11 active certifications are confirmed with no invented dates or verify links", () => {
  assert.equal(ACTIVE_CERTIFICATIONS.length, 11);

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

test("Microsoft AI Agent Builder and Cloud and AI Security Engineer are active associates after Azure Administrator", () => {
  const added = ACTIVE_CERTIFICATIONS.slice(-3);
  assert.deepEqual(
    added.map((c) => [c.id, c.title, c.domains, c.order]),
    [
      ["azure-admin-assoc", "Microsoft Certified: Azure Administrator Associate", ["cloud", "platform"], 10],
      ["azure-ai-agent-builder-assoc", "Microsoft Certified: AI Agent Builder Associate", ["ai"], 11],
      [
        "azure-cloud-ai-security-assoc",
        "Microsoft Certified: Cloud and AI Security Engineer Associate",
        ["cloud", "ai"],
        12,
      ],
    ],
  );

  const llmsTxt = fs.readFileSync(path.join(process.cwd(), "public", "llms.txt"), "utf8");
  for (const cert of added.slice(1)) {
    assert.equal(cert.provider, "Microsoft");
    assert.equal(cert.vendor, "azure");
    assert.equal(cert.tier, "active");
    assert.equal(cert.level, "Associate");
    assert.ok(llmsTxt.includes(`- ${cert.title} (confirmed)\n`));
  }
  assert.equal(ACTIVE_VENDORS.find((v) => v.id === "azure")?.count, 4);
});

test("IEEE Senior Member panel review is listed in memberships, engagements, and llms.txt", () => {
  const index = MEMBERSHIPS_AND_SERVICE.findIndex((m) => m.id === "ieee-senior-member-panel");
  assert.equal(MEMBERSHIPS_AND_SERVICE[index - 1]?.id, "ieee-senior-member");
  const panel = MEMBERSHIPS_AND_SERVICE[index];
  assert.equal(panel.title, "IEEE Senior Member Panel Reviewer");
  assert.equal(panel.organization, "IEEE Admission and Advancement Committee");
  assert.equal(panel.category, "Peer Review");
  assert.equal(panel.status, "Completed Nov 2026");

  const senior = ENGAGEMENTS.findIndex(
    (e) => e.title === "IEEE Senior Member & volunteer leadership",
  );
  assert.equal(ENGAGEMENTS[senior]?.year, "2026–");
  assert.deepEqual(ENGAGEMENTS[senior - 1], {
    kind: "Review",
    title: "Senior Member elevation panel reviewer",
    venue: "IEEE Admission and Advancement Committee",
    year: "Nov 2026",
  });

  const llmsTxt = fs.readFileSync(path.join(process.cwd(), "public", "llms.txt"), "utf8");
  assert.ok(
    llmsTxt.includes(
      "- IEEE Senior Member\n- IEEE Senior Member Panel Reviewer — IEEE Admission and Advancement Committee (Nov 2026)\n",
    ),
  );
});

test("IEEE-USA Congressional Visits Day is listed as participation in memberships, engagements, and llms.txt", () => {
  // Exact matches keep the copy to the confirmed event, issuer, role, and date.
  const index = MEMBERSHIPS_AND_SERVICE.findIndex((m) => m.id === "ieee-usa-cvd-2026");
  assert.equal(MEMBERSHIPS_AND_SERVICE[index - 1]?.id, "ieee-senior-member-panel");
  assert.deepEqual(MEMBERSHIPS_AND_SERVICE[index], {
    id: "ieee-usa-cvd-2026",
    title: "IEEE-USA Congressional Visits Day",
    organization: "IEEE-USA",
    category: "Service",
    detail: "Participant in IEEE-USA Congressional Visits Day (March 18, 2026).",
    status: "Participant",
    icon: "users",
  });

  assert.deepEqual(
    ENGAGEMENTS.filter((e) => /Congressional/.test(e.title)),
    [
      {
        kind: "Service",
        title: "Congressional Visits Day participant",
        venue: "IEEE-USA",
        year: "Mar 2026",
      },
    ],
  );

  const llmsTxt = fs.readFileSync(path.join(process.cwd(), "public", "llms.txt"), "utf8");
  assert.ok(llmsTxt.includes("- IEEE-USA Congressional Visits Day — Participant (Mar 18, 2026)\n"));

  const readme = fs.readFileSync(path.join(process.cwd(), "README.md"), "utf8");
  assert.ok(readme.includes(`${MEMBERSHIPS_AND_SERVICE.length}-card Memberships & Peer Service strip`));
});

test("NVIDIA certification uses the exact certificate title and Associate level", () => {
  const nvidia = FLAGSHIP_CERTIFICATIONS.find((c) => c.id === "nvidia-ai-infra");
  assert.equal(nvidia?.title, "NVIDIA-Certified Associate: AI Infrastructure and Operations");
  assert.equal(nvidia?.shortTitle, "AI Infrastructure and Operations");
  assert.equal(nvidia?.level, "Associate");
  assert.equal(nvidia?.order, 7);

  const llmsTxt = fs.readFileSync(path.join(process.cwd(), "public", "llms.txt"), "utf8");
  assert.ok(
    llmsTxt.includes("- NVIDIA-Certified Associate: AI Infrastructure and Operations (confirmed)\n"),
  );
});

test("Certification counts are 11 active / 7 flagship / 6 vendors everywhere they are hardcoded", () => {
  assert.equal(CERT_STATS.activeCount, 11);
  assert.equal(CERT_STATS.flagshipCount, 7);
  assert.equal(CERT_STATS.vendorCount, 6);

  const read = (...p: string[]) => fs.readFileSync(path.join(process.cwd(), ...p), "utf8");
  const llmsTxt = read("public", "llms.txt");
  assert.match(llmsTxt, /## Active Certifications \(11 Active · 6 Vendors\)/);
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
  assert.doesNotMatch(llmsTxt, /\b(9|10|12) Active\b|Flagship 6/);

  const siteJs = read("src", "scripts", "site.js");
  assert.match(siteJs, /11 active certs across/);
  assert.doesNotMatch(siteJs, /\b(9|10|12) active certs\b/);

  assert.match(read("README.md"), /\b11 active credentials across 6\b/);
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

// The old resume PDF was removed (#20 / #31). Update this test when a new one is added.
test("Résumé links go to /about and no resume PDF is linked or published", () => {
  assert.equal(SITE.resume, "/about");

  const src = path.join(process.cwd(), "src");
  for (const file of fs.readdirSync(src, { recursive: true, encoding: "utf8" })) {
    if (!fs.statSync(path.join(src, file)).isFile()) continue;
    assert.doesNotMatch(fs.readFileSync(path.join(src, file), "utf8"), /resume\.pdf/i, file);
  }

  const published = fs.readdirSync(path.join(process.cwd(), "public"), {
    recursive: true,
    encoding: "utf8",
  });
  assert.deepEqual(published.filter((f) => /(resume|sanna).*\.pdf$/i.test(f)), []);
});

test("Awards lead with ACSAC 2026 and include ACT-IAC 2026", () => {
  assert.match(AWARDS[0].title, /Best Case Studies Presentation Award/);
  assert.ok(AWARDS.some((a) => /ACT-IAC/i.test(a.title)));
});

test("Platform One Selection award uses the approved wording", () => {
  const award = AWARDS.find((a) => a.title === "Platform One Selection");
  assert.equal(
    award?.significance,
    "Selected into the merit-based Platform One engineering team.",
  );
});

test("Conference talks match the approved titles, venues, and order in data and llms.txt", () => {
  assert.deepEqual(TALKS, [
    {
      kind: "Talk",
      title: "Infrastructure-Layer Attack Surface Reduction for MCP-Based AI Agents",
      venue: "InnoAI 2026 (Thailand) — Speaker and session chair",
      year: "2026",
    },
    {
      kind: "Talk",
      title: "AI-Powered FDA Inspection Data Extraction",
      venue: "13th Annual FDA Scientific Computing Days 2026",
      year: "2026",
    },
    {
      kind: "Talk",
      title: "DevSecOps for Mission-Critical Systems",
      venue: "AFCEA Alamo ACE 2023",
      year: "2023",
    },
  ]);

  const llmsTxt = fs.readFileSync(path.join(process.cwd(), "public", "llms.txt"), "utf8");
  const list = TALKS.map((t) => `- **${t.title}** — ${t.venue}\n`).join("");
  assert.ok(llmsTxt.includes(`## Conference Talks\n\n${list}\n## Trade Publications\n`));
});

test("Trade publications list title and publication only and stay out of POSTS", () => {
  // Exact match also blocks unconfirmed dates and links.
  assert.deepEqual(TRADE_PUBLICATIONS, [
    {
      title: "Context Engineering: The Next Frontier in AI-Driven DevOps",
      publication: "DevOps.com",
    },
    {
      title: "The Orchestration Layer: Why Your AI Agent Needs a Nervous System",
      publication: "Techstrong.ai",
    },
    {
      title: "Cross-LLM Security for AI Agent Supply Chains",
      publication: "DevOps.com",
    },
    {
      title: "AWS Sage: Secure MCP Server for AI Agents",
      publication: "DevOps.com",
    },
  ]);
  for (const item of TRADE_PUBLICATIONS) {
    assert.ok(!POSTS.some((p) => p.title === item.title), `${item.title} must not be a post`);
  }

  const llmsTxt = fs.readFileSync(path.join(process.cwd(), "public", "llms.txt"), "utf8");
  const list = TRADE_PUBLICATIONS.map((t) => `- **${t.title}** — ${t.publication}\n`).join("");
  assert.ok(llmsTxt.includes(`## Trade Publications\n\n${list}\n## Honors & Awards\n`));
});

test("CMS contract credit appears exactly once in the Experience source and in llms.txt", () => {
  const line =
    "Technical lead on the winning proposal for CMS's Hybrid Cloud Product Engineering & Operations contract, worth up to $43.9M over five years, selected from five offers.";
  for (const file of ["src/components/Experience.astro", "public/llms.txt"]) {
    const source = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    assert.equal(source.split(line).length - 1, 1, file);
  }
});

test("Current employer and agency roles are stated in About, Experience, and llms.txt", () => {
  const read = (file: string) =>
    fs
      .readFileSync(path.join(process.cwd(), file), "utf8")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ");
  for (const file of ["src/components/About.astro", "src/components/Experience.astro", "public/llms.txt"]) {
    const source = read(file);
    for (const fact of [
      "Enterprise AI Architect at Precise Software Solutions",
      "AI Liaison / Lead Security Engineer",
      "Enterprise AI Engineer & AI Architect",
      "Office of the Chief Information Officer (OCIO)",
      "Office of the Assistant Secretary for Administration and Management (OASAM)",
      "Office of the Deputy Administrator",
    ]) {
      assert.ok(source.includes(fact), `${file} must state: ${fact}`);
    }
    assert.doesNotMatch(source, /AI Lead Architect|AI Product Developer/, file);
  }
  assert.match(SITE.description, /^Enterprise AI Architect at Precise Software Solutions/);
});

test("Employer scrub: zero legacy employer names or contract dollar figures across data and llms.txt", () => {
  const forbidden = /VivSoft|Hitachi Vantara|REAN Cloud|\$44M|\$15\.6M|arun\.sanna@outlook\.com/i;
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
