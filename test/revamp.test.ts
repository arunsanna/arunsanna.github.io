import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  ACTIVE_CERTIFICATIONS,
  ARCHIVE_CERTIFICATIONS,
  FLAGSHIP_CERTIFICATIONS,
  MEMBERSHIPS_AND_SERVICE,
} from "../src/data/certifications.ts";
import { PUBLICATIONS, RESEARCH_PROFILES } from "../src/data/publications.ts";
import { SITE } from "../src/data/site.ts";
import { AWARDS, MARQUEE, RECOGNITION } from "../src/data/content.ts";

test("Flagship 6 certifications match the coordinated spotlight set", () => {
  assert.equal(FLAGSHIP_CERTIFICATIONS.length, 6);
  assert.deepEqual(
    FLAGSHIP_CERTIFICATIONS.map((c) => c.id),
    [
      "gcp-pca",
      "aws-sap",
      "azure-sae",
      "claude-architect-pro",
      "cncf-cka",
      "nvidia-ai-infra",
    ],
  );
});

test("Active certifications include Palantir Certified Foundry Expert and honest verificationStatus", () => {
  assert.equal(ACTIVE_CERTIFICATIONS.length, 9);
  const palantir = ACTIVE_CERTIFICATIONS.find(
    (c) => c.id === "palantir-foundry-expert",
  );
  assert.ok(palantir, "Palantir Certified Foundry Expert must be active");
  if (!palantir) return;
  assert.equal(palantir.title, "Palantir Certified Foundry Expert");

  for (const cert of ACTIVE_CERTIFICATIONS) {
    assert.ok(
      cert.verificationStatus === "confirmed" ||
        cert.verificationStatus === "pending",
      `Active cert ${cert.id} must declare explicit verificationStatus`,
    );
    assert.equal(cert.issued, undefined, "Do not invent unconfirmed dates");
    assert.equal(cert.verifyUrl, undefined, "Do not invent unconfirmed verify URLs");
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
