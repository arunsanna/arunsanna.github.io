// Every figure here comes from the site's data files. `proof` holds exact text
// that must exist in the named file; scripts/check-facts.mjs verifies it.

export type Look =
  | "earth" | "mars" | "jupiter" | "saturn" | "moon"
  | "mercury" | "venus" | "neptune" | "uranus";

export interface Proof {
  file: "assets/projects.json" | "src/data/content.ts" | "src/data/site.ts" | "src/data/publications.ts";
  text: string;
}

export interface Planet {
  id: string;
  /** The planet’s name: it heads the panel. */
  name: string;
  value: string;
  label: string;
  /** Short line under the key figure. */
  title: string;
  text: string;
  tags: string[];
  look: Look;
  /** Radius and orbit radius in system units; the star is 6 to 8. */
  size: number;
  orbit: number;
  /** Orbit inclination and node, degrees. */
  incline: number;
  node: number;
  /** Starting angle on the orbit, degrees. */
  start: number;
  /** Orbit eccentricity. */
  ecc: number;
  /** Hue turn (radians) and tint, so reused maps read as different worlds. */
  hue?: number;
  tint?: [number, number, number];
  proof: Proof[];
}

export interface Project {
  id: string;
  name: string;
  kind: string;
  preview: string;
  blurb: string;
  builtWith: string;
  quick: { what: string; value: string; label: string };
  story: string;
  /** Position in the galaxy disc: radius (0 to 1 of the disc) and angle in degrees. */
  at: { r: number; angle: number; height: number };
  star: { size: number; color: [number, number, number] };
  planets: Planet[];
}

const P = "assets/projects.json" as const;
const C = "src/data/content.ts" as const;
const S = "src/data/site.ts" as const;
const B = "src/data/publications.ts" as const;
const LIVE = "https://arunsanna.com";

export const PROJECTS: Project[] = [
  {
    id: "platform-one",
    name: "Platform One",
    kind: "U.S. Air Force",
    preview: "Foundation engineer on the platform behind 400+ mission apps.",
    blurb: "The Department of Defense’s largest secure platform-as-a-service. I was a foundation engineer and top contributor.",
    builtWith: "Kubernetes, Istio, GitLab and AWS",
    quick: { what: "U.S. Air Force. Lead architect for secure patterns.", value: "400+", label: "mission apps" },
    story: `${LIVE}/work/dod-platform-one`,
    at: { r: 0.6, angle: 62, height: 0.4 },
    star: { size: 7.2, color: [1.0, 0.72, 0.36] },
    planets: [
      {
        id: "apps", name: "Mission apps", value: "400+", label: "mission apps", title: "apps on one secure platform",
        text: "As lead architect, I set the secure patterns these applications run on. Shared guardrails let teams go from idea to approved in a 4-week cycle.",
        tags: ["Kubernetes", "Istio", "GitLab", "AWS"],
        look: "earth", size: 3.4, orbit: 14, incline: 12, node: 20, start: 312, ecc: 0.02,
        proof: [{ file: P, text: '"value": "400+"' }, { file: S, text: "Lead Architect on secure patterns supporting 400+ mission applications" }],
      },
      {
        id: "containers", name: "Containers", value: "20K+", label: "containers", title: "containers running on the platform",
        text: "I implemented strong controls on how services talk to each other, and rotation of the security certificates they rely on.",
        tags: ["Kubernetes", "Istio", "AWS"],
        look: "mars", size: 2.3, orbit: 20, incline: 48, node: 95, start: 345, ecc: 0.05,
        proof: [{ file: P, text: '"value": "20K+"' }, { file: P, text: "strong service-to-service controls and certificate rotation" }],
      },
      {
        id: "teams", name: "DoD teams", value: "150+", label: "DoD teams", title: "Department of Defense teams",
        text: "Teams across mission systems shared one platform. Automated delivery cut their deployment timelines from years to weeks.",
        tags: ["GitLab", "Kubernetes"],
        look: "jupiter", size: 4.1, orbit: 28, incline: -34, node: 30, start: 22, ecc: 0.03,
        proof: [{ file: P, text: '"value": "150+"' }, { file: P, text: "Reduced deployment timelines from years to weeks" }],
      },
      {
        id: "ato", name: "Authority to operate", value: "4 weeks", label: "to authority to operate", title: "authority-to-operate cycle",
        text: "Authority to operate is the security approval a system needs before it goes live. Continuous authority to operate made a 4-week cycle real.",
        tags: ["cATO", "NIST SP 800-53"],
        look: "saturn", size: 3.1, orbit: 37, incline: 66, node: -25, start: 181, ecc: 0.04,
        proof: [{ file: P, text: '"value": "4 Weeks"' }, { file: C, text: "made a 4-week ATO cycle real" }],
      },
      {
        id: "award", name: "Project of the Year", value: "2024", label: "Project of the Year", title: "Project of the Year",
        text: "The SECAF award recognized Platform One’s PartyBus: national defense platform modernization supporting 400+ mission applications.",
        tags: [],
        look: "moon", size: 1.9, orbit: 45, incline: -14, node: 120, start: 357, ecc: 0.06,
        proof: [{ file: C, text: "national defense platform modernization supporting 400+ mission applications" }, { file: C, text: 'title: "Project of the Year"' }],
      },
    ],
  },
  {
    id: "cms-healthcare",
    name: "CMS Healthcare",
    kind: "Federal health",
    preview: "Led cloud modernization for federal health systems in a 90-day window.",
    blurb: "High-speed modernization for CMS workloads, with secure cloud migration and faster release cycles.",
    builtWith: "AWS EKS, Terraform, GitLab CI and Docker",
    quick: { what: "Led cloud modernization in a 90-day window.", value: "40%", label: "lower cost" },
    story: `${LIVE}/work/cms-healthcare-modernization`,
    at: { r: 0.42, angle: 168, height: -0.3 },
    star: { size: 6.7, color: [1.0, 0.86, 0.62] },
    planets: [
      {
        id: "cost", name: "Cost", value: "40%", label: "lower cost", title: "cost reduction",
        text: "Modernizing CMS workloads and moving them to a secure cloud platform cut cost by 40%.",
        tags: ["AWS EKS", "Terraform"],
        look: "venus", size: 2.6, orbit: 13, incline: -22, node: 10, start: 236, ecc: 0.02,
        proof: [{ file: P, text: '"value": "40%", "label": "Cost Reduction"' }],
      },
      {
        id: "window", name: "Migration", value: "90 days", label: "migration window", title: "migration window",
        text: "I led the modernization while keeping compliance with FISMA, NIST and FedRAMP controls.",
        tags: ["AWS EKS", "FedRAMP"],
        look: "neptune", size: 3.5, orbit: 20, incline: 40, node: 75, start: 349, ecc: 0.04,
        proof: [{ file: P, text: '"value": "90 Days"' }, { file: P, text: "Maintained compliance with FISMA, NIST, and FedRAMP controls" }],
      },
      {
        id: "services", name: "Microservices", value: "50+", label: "microservices", title: "microservices",
        text: "I established repeatable patterns that build security into delivery, for federal teams to reuse.",
        tags: ["Docker", "GitLab CI", "Terraform"],
        look: "mercury", size: 2.1, orbit: 27, incline: 70, node: -40, start: 175, ecc: 0.05,
        proof: [{ file: P, text: '"value": "50+"' }, { file: P, text: "Established repeatable DevSecOps patterns for federal teams" }],
      },
      {
        id: "apps", name: "Applications", value: "5", label: "apps modernized", title: "applications modernized",
        text: "The work improved reliability and operational visibility for health systems.",
        tags: ["AWS EKS", "Docker"],
        look: "saturn", size: 3.3, orbit: 36, incline: -48, node: 35, start: 71, ecc: 0.03, hue: 0.25,
        proof: [{ file: P, text: '"value": "5", "label": "Apps Modernized"' }, { file: P, text: "Improved reliability and operational visibility for health systems" }],
      },
      {
        id: "weekly", name: "Release cadence", value: "Weekly", label: "releases", title: "deployments",
        text: "Release cadence went from months to weekly deployments.",
        tags: ["GitLab CI"],
        look: "moon", size: 2.0, orbit: 43, incline: 18, node: 110, start: 353, ecc: 0.05, tint: [1.05, 0.95, 0.85],
        proof: [{ file: P, text: "Accelerated release cadence from months to weekly deployments" }],
      },
    ],
  },
  {
    id: "agentmesh",
    name: "AgentMesh",
    kind: "Award-winning research",
    preview: "A policy checkpoint for AI agents. Sole author, award winner at ACSAC 2026.",
    blurb: "A policy checkpoint that sits between AI agents and the tools they call. I am the sole author.",
    builtWith: "Open Policy Agent and Model Context Protocol",
    quick: { what: "A policy checkpoint for AI agents.", value: "2026", label: "presented at ACSAC, sole author" },
    story: `${LIVE}/research`,
    at: { r: 0.6, angle: -28, height: 0.2 },
    star: { size: 6.4, color: [0.62, 0.78, 1.0] },
    planets: [
      {
        id: "award", name: "The award", value: "Award", label: "Best Case Studies Presentation", title: "Best Case Studies Presentation, ACSAC 2026",
        text: "Awarded on December 11, 2026 at the 42nd IEEE Annual Computer Security Applications Conference.",
        tags: ["Agentic AI"],
        look: "jupiter", size: 3.8, orbit: 14, incline: 20, node: 40, start: 289, ecc: 0.02, hue: 0.12,
        proof: [{ file: B, text: "Best Case Studies Presentation Award · Dec 11, 2026" }],
      },
      {
        id: "opa", name: "Policy engine", value: "OPA", label: "policy engine", title: "decides what an agent may do",
        text: "Open Policy Agent rules give every request a predictable yes or no, with policy boundaries that can be audited.",
        tags: ["OPA", "Policy Proxy"],
        look: "uranus", size: 2.9, orbit: 21, incline: -52, node: 100, start: 65, ecc: 0.05,
        proof: [{ file: B, text: "delivering deterministic authorization, tool-call mediation, and auditable policy boundaries" }],
      },
      {
        id: "mcp", name: "Agent traffic", value: "MCP", label: "agent traffic", title: "traffic checked on the way through",
        text: "The proxy sits on Model Context Protocol traffic, the messages agents use to call tools, and mediates each tool call.",
        tags: ["MCP Security", "Agentic AI"],
        look: "mars", size: 2.4, orbit: 29, incline: 62, node: 5, start: 163, ecc: 0.04, tint: [0.95, 0.9, 1.0],
        proof: [{ file: B, text: "enforcement proxy interposed on Model Context Protocol (MCP) agent traffic" }],
      },
      {
        id: "author", name: "The paper", value: "Sole", label: "author", title: "author of the paper",
        text: "“AgentMesh: An OPA Policy Proxy for MCP Agent Traffic” appears in the ACSAC 2026 case studies track.",
        tags: ["ACSAC 2026"],
        look: "mercury", size: 2.0, orbit: 37, incline: -15, node: 60, start: 16, ecc: 0.06,
        proof: [{ file: B, text: "Arun Sanna (Sole Author)" }],
      },
    ],
  },
  {
    id: "allies-refuge",
    name: "Allies Refuge",
    kind: "Humanitarian",
    preview: "Platform operations behind the evacuation of 124,334 people, with zero incidents.",
    blurb: "Platform operations for the largest evacuation in U.S. history. I led the platform deployment.",
    builtWith: "High availability, auto scaling and incident response",
    quick: { what: "Platform operations for the 2021 evacuation.", value: "124,334", label: "people, zero security incidents" },
    story: `${LIVE}/work/operation-allies-refuge`,
    at: { r: 0.66, angle: 222, height: -0.2 },
    star: { size: 7.7, color: [1.0, 0.5, 0.24] },
    planets: [
      {
        id: "people", name: "People evacuated", value: "124,334", label: "people evacuated", title: "people evacuated",
        text: "I led platform operations supporting the largest evacuation in U.S. history.",
        tags: ["High Availability", "SRE"],
        look: "earth", size: 3.5, orbit: 15, incline: -16, node: 15, start: 153, ecc: 0.02,
        proof: [{ file: C, text: "Led platform operations supporting 124,334 evacuations — the largest evacuation in U.S. history — with zero incidents" }],
      },
      {
        id: "zero", name: "Security", value: "Zero", label: "security incidents", title: "security incidents",
        text: "The platform carried the operation without a single security incident.",
        tags: ["Incident Response"],
        look: "moon", size: 2.1, orbit: 22, incline: 46, node: 80, start: 297, ecc: 0.05,
        proof: [{ file: S, text: "124,334 evacuations with zero security incidents" }],
      },
      {
        id: "uptime", name: "Uptime", value: "24/7", label: "uptime", title: "uptime",
        text: "The platform scaled rapidly under extreme load without service interruption.",
        tags: ["High Availability", "Auto Scaling"],
        look: "neptune", size: 3.3, orbit: 30, incline: -58, node: 40, start: 29, ecc: 0.03, hue: -0.25,
        proof: [{ file: P, text: '"value": "24/7"' }, { file: P, text: "Scaled rapidly under extreme load without service interruption" }],
      },
      {
        id: "deploy", name: "Deployment", value: "Hours", label: "to deploy", title: "to deploy",
        text: "Deployments took hours. The platform enabled real-time coordination across military and allied teams.",
        tags: ["Auto Scaling", "SRE"],
        look: "venus", size: 2.5, orbit: 38, incline: 24, node: 130, start: 3, ecc: 0.05,
        proof: [{ file: P, text: '"value": "Hours", "label": "Deploy Time"' }, { file: P, text: "Enabled real-time coordination across military and allied teams" }],
      },
    ],
  },
  {
    id: "enterprise-ai",
    name: "Enterprise AI",
    kind: "Private sector",
    preview: "Brought generative AI into daily engineering across teams.",
    blurb: "I drove enterprise generative AI adoption and AI-assisted engineering practices across teams.",
    builtWith: "OpenAI, Claude, Gemini and SageMaker",
    quick: { what: "Brought generative AI into daily engineering.", value: "35%", label: "of code written with AI" },
    story: `${LIVE}/work/enterprise-ai-transformation`,
    at: { r: 0.6, angle: 272, height: 0.3 },
    star: { size: 6.9, color: [0.88, 0.92, 1.0] },
    planets: [
      {
        id: "code", name: "Code", value: "35%", label: "of code written with AI", title: "of code written with generative AI",
        text: "I put AI tooling and workflows into everyday use across engineering teams.",
        tags: ["OpenAI", "Claude", "Gemini"],
        look: "neptune", size: 3.4, orbit: 14, incline: 18, node: 30, start: 299, ecc: 0.02,
        proof: [{ file: P, text: '"value": "35%", "label": "Code via GenAI"' }, { file: P, text: "Operationalized AI tooling and workflows across engineering teams" }],
      },
      {
        id: "productivity", name: "Productivity", value: "30%", label: "productivity lift", title: "productivity lift",
        text: "Throughput went up and cycle times came down across software delivery.",
        tags: ["Agents", "Claude"],
        look: "mars", size: 2.4, orbit: 21, incline: -44, node: 85, start: 309, ecc: 0.05, hue: 0.2,
        proof: [{ file: P, text: '"value": "30%"' }, { file: P, text: "Improved throughput and reduced cycle times across software delivery" }],
      },
      {
        id: "proposals", name: "Proposals", value: "40%", label: "less proposal time", title: "less time on proposals",
        text: "I built proposal and contract workflows in which AI looks up source material before it writes.",
        tags: ["RAG", "OpenAI"],
        look: "jupiter", size: 3.9, orbit: 29, incline: 54, node: -20, start: 164, ecc: 0.03, tint: [0.95, 1.0, 1.08],
        proof: [{ file: P, text: '"value": "40%", "label": "Proposal Time Cut"' }, { file: P, text: "Built RAG-assisted proposal and contract workflows" }],
      },
      {
        id: "playbooks", name: "Playbooks", value: "Playbooks", label: "for every team", title: "that teams can repeat",
        text: "Repeatable enablement playbooks let AI adoption grow at scale.",
        tags: ["Agents", "SageMaker"],
        look: "uranus", size: 2.8, orbit: 38, incline: -20, node: 120, start: 356, ecc: 0.05,
        proof: [{ file: P, text: "Created repeatable enablement playbooks for adoption at scale" }],
      },
    ],
  },
];

export const STATS = [
  { value: "10+", label: "years shipping" },
  { value: "400+", label: "apps on Platform One" },
  { value: "124,334", label: "people evacuated, zero incidents" },
  { value: "3", label: "peer-reviewed papers" },
  { value: "11", label: "active certifications" },
];

export const PAPERS = [
  { title: "AgentMesh", venue: "ACSAC 2026" },
  { title: "False assurance in cloud controls", venue: "IEEE CLOUD 2026" },
  { title: "Backdoor detection across AI models", venue: "JCSTS, 2025" },
];

export const RECOGNITION = [
  { title: "Best Case Studies Presentation Award", venue: "ACSAC 2026" },
  { title: "IEEE Senior Member", venue: "2026" },
  { title: "ACT-IAC Hackathon, second place", venue: "2026" },
  { title: "SECAF Project of the Year", venue: "Platform One, 2024" },
];

export const EMAIL = "arun.sanna@ieee.org";

export const LINKS = {
  nav: ["Work", "Research", "Writing", "Speaking", "About"].map((label) => ({ label, href: `${LIVE}/${label.toLowerCase()}` })),
  profiles: [
    { label: "LinkedIn", href: "https://linkedin.com/in/arunsanna" },
    { label: "GitHub", href: "https://github.com/arunsanna" },
    { label: "Google Scholar", href: "https://scholar.google.com/citations?user=PPqmZPYAAAAJ&hl=en" },
    { label: "ORCID", href: "https://orcid.org/0009-0003-5131-2688" },
  ],
};