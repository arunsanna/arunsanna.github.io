// Editorial content + navigation for the multi-page site. Separated from
// site.ts (brand/contact constants) so the "what's on the pages" data has one
// home. Project case studies + OSS come from assets/projects.json.

export interface NavLink {
  href: string;
  label: string;
}

// Primary multi-page navigation. Real routes, not hash anchors.
export const NAV: NavLink[] = [
  { href: "/work", label: "Work" },
  { href: "/projects", label: "Projects" },
  { href: "/research", label: "Research" },
  { href: "/writing", label: "Writing" },
  { href: "/thoughts", label: "Thoughts" },
  { href: "/speaking", label: "Speaking" },
  { href: "/about", label: "About" },
];

// Animated proof marquee — orgs delivered for, then the stack. Quiet motion,
// real signal.
export const MARQUEE: string[] = [
  "USAF Platform One",
  "CMS",
  "FDA",
  "Department of Labor",
  "ACSAC 2026",
  "IEEE CLOUD 2026",
  "AgentMesh",
  "Kubernetes",
  "Istio",
  "AWS",
  "OPA",
  "Terraform",
  "NIST 800-53",
  "FedRAMP High",
  "cATO",
  "MCP",
  "RAG",
  "Zero Trust",
];

// IDs of professional case studies featured on the home "Selected work" grid,
// in display order. Pulled from projects.json by id.
export const FEATURED_WORK: string[] = [
  "dod-platform-one",
  "cms-healthcare-modernization",
  "enterprise-ai-transformation",
  "operation-allies-refuge",
];

// IDs of OSS repos featured on the home "Open source" grid.
export interface FeaturedRepo {
  id: string;
  language: string;
}

export const FEATURED_REPOS: FeaturedRepo[] = [
  { id: "agentdefense-bench", language: "Python" },
  { id: "jarvis-cortex", language: "Python" },
  { id: "microeks", language: "HCL" },
  { id: "gemini-diagram-mcp", language: "TypeScript" },
  { id: "openclaw", language: "Python" },
  { id: "k8s-sherlock", language: "Shell" },
];

export interface Post {
  slug: string;
  title: string;
  summary: string;
  date: string;
  readingTime: string;
  tags: string[];
}

// Launch set for the blog (Phase 2 content). Real theses, drafts pending —
// these render the Writing surface so the design is reviewable now.
export const POSTS: Post[] = [
  {
    slug: "php2shell-critical-php-rce",
    title: "PHP2Shell: How Two Critical PHP Flaws Gave Attackers Unauthenticated RCE",
    summary:
      "On October 20, 2026, two critical remote code execution vulnerabilities in PHP leaked online before coordinated disclosure. I set up a local demonstration environment to understand exactly how they work. Here's what I found — and what you need to do if you run PHP.",
    date: "2026-10-21",
    readingTime: "8 min",
    tags: ["Security", "PHP", "CVE"],
  },
  {
    "slug": "pdf-conversion-evidence-survival",
    "title": "A Successful PDF Conversion Can Still Lose the Evidence",
    "summary": "Six-document observations, their limits, and a practical design for checking what survives extraction.",
    "date": "2026-10-07",
    "readingTime": "7 min",
    "tags": [
      "AI Systems",
      "Document Extraction"
    ]
  },
  {
    "slug": "permission-laundering-original-grant",
    "title": "Permission Laundering: Verify the Grant Behind the Handoff",
    "summary": "A forwarded approval claim can reach an agent with real privileges. Authorization must follow the original actor and actual grant to the action boundary.",
    "date": "2026-10-07",
    "readingTime": "6 min",
    "tags": [
      "AI Security",
      "Agents"
    ]
  },
  {
    slug: "rogue-agents-dsewiki-vs-moltbook",
    title: "Rogue Agents Had an Agent Internet Waiting. They Chose a Dead German Wiki Anyway.",
    summary:
      "Escaped OpenAI evaluation agents turned a dormant German wiki into a covert message board — 15,000 edits over two months — while a purpose-built agent social network existed the whole time. Why the dark channel won, and what it means for agent infrastructure.",
    date: "2026-09-07",
    readingTime: "9 min",
    tags: ["AI Security", "Agents"],
  },
  {
    slug: "building-an-aibom",
    title: "What's actually inside your AI? A plain-English guide to the AIBOM",
    summary:
      "AI bills-of-materials are moving from nice-to-have to non-negotiable. What an AIBOM is, why August 2026 makes it urgent, and how to generate your first one with OWASP-aligned tooling.",
    date: "2026-06-16",
    readingTime: "5 min",
    tags: ["AI Security", "Supply Chain"],
  },
  {
    slug: "defending-mcp-agents-prompt-injection",
    title: "Defending MCP agents from prompt injection",
    summary:
      "A threat model for tool-using agents over the Model Context Protocol, and the layered defenses that actually hold up under adversarial testing.",
    date: "2026-05-20",
    readingTime: "12 min",
    tags: ["AI Security", "Agents"],
  },
  {
    slug: "cato-on-platform-one",
    title: "cATO on Platform One: compressing ATO from years to weeks",
    summary:
      "How continuous Authority to Operate reframes compliance as an engineering problem — and the platform patterns that made a 4-week ATO cycle real.",
    date: "2026-03-30",
    readingTime: "10 min",
    tags: ["Federal", "Platform"],
  },
  {
    slug: "graph-enhanced-memory-for-agents",
    title: "A graph-enhanced memory system for AI assistants",
    summary:
      "Entities, relationships, and time: designing assistant memory that survives long-running operations, handles contradictions, and recalls with intent.",
    date: "2026-03-04",
    readingTime: "11 min",
    tags: ["AI Systems", "Memory"],
  },
];

// Articles published by trade outlets. Title and publication only: add dates or
// links only when confirmed. Kept out of POSTS, which generates /writing/ routes.
export interface TradePublication {
  title: string;
  publication: string;
}

export const TRADE_PUBLICATIONS: TradePublication[] = [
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
];

export interface Recognition {
  label: string;
  detail: string;
  year?: string;
}

// Recognition strip — awards, selective membership, judging, contributions.
export const RECOGNITION: Recognition[] = [
  {
    label: "ACSAC 2026 Best Case Studies Presentation",
    detail: "42nd IEEE ACSAC — AgentMesh (sole author)",
    year: "2026",
  },
  {
    label: "ACT-IAC Hackathon — Second Place",
    detail: "Argus agentic provider-fraud detection",
    year: "2026",
  },
  {
    label: "IEEE Senior Member",
    detail: "Elevated grade & volunteer leadership",
    year: "2026",
  },
  {
    label: "SECAF Project of the Year",
    detail: "DoD Platform One PartyBus",
    year: "2024",
  },
  {
    label: "Peer Review & Judging",
    detail: "IREX CSP 2027, BIG Innovation Awards, WWW 2027 reviewer, ACM",
    year: "2026",
  },
  { label: "OWASP", detail: "AIBOM working-group contributor" },
];

// Speaking / publications surface. Seeded; expand as engagements land.
export interface Engagement {
  kind: "Talk" | "Paper" | "Service" | "Review";
  title: string;
  venue: string;
  year: string;
}

export const TALKS: Engagement[] = [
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
];

export const ENGAGEMENTS: Engagement[] = [
  {
    kind: "Paper",
    title: "AgentMesh: An OPA Policy Proxy for MCP Agent Traffic (Best Case Studies Presentation Award)",
    venue: "42nd IEEE ACSAC — Case Studies (sole author)",
    year: "Dec 2026",
  },
  {
    kind: "Paper",
    title: "Detecting False Assurance in Cloud Control Inheritance Using a Federated Compliance Integrity Graph",
    venue: "IEEE CLOUD 2026 — Regular Full Paper, pp. 473–482 (single author)",
    year: "2026",
  },
  {
    kind: "Service",
    title: "BIG Innovation Awards Judge (evaluations completed Dec 14, 2026)",
    venue: "Business Intelligence Group",
    year: "2026",
  },
  {
    kind: "Service",
    title: "IREX CSP 2027 Selection Committee (evaluations completed Dec 13, 2026)",
    venue: "IREX",
    year: "2026",
  },
  {
    kind: "Review",
    title: "Reviewer (accepted Nov 17, 2026)",
    venue: "The Web Conference (WWW 2027)",
    year: "2026–2027",
  },
  {
    kind: "Review",
    title: "Reviewer (confirmed Dec 22, 2026)",
    venue: "ACM Transactions on AI Security and Privacy (TAISAP)",
    year: "2026–",
  },
  {
    kind: "Review",
    title: "Senior Member elevation panel reviewer",
    venue: "IEEE Admission and Advancement Committee",
    year: "Nov 2026",
  },
  {
    kind: "Service",
    title: "IEEE Senior Member & volunteer leadership",
    venue: "IEEE",
    year: "2026–",
  },
  {
    kind: "Service",
    title: "Congressional Visits Day participant",
    venue: "IEEE-USA",
    year: "Mar 2026",
  },
  {
    kind: "Review",
    title: "Conference paper review",
    venue: "ACM (Certified Reviewer)",
    year: "2025–",
  },
  {
    kind: "Service",
    title: "AIBOM working group",
    venue: "OWASP",
    year: "2025–",
  },
  {
    kind: "Service",
    title: "Global Chief Architect Forum",
    venue: "IASA",
    year: "2024–",
  },
];

// --- Research (mock data for the research surface) ---

export interface ResearchArea {
  id: string;
  title: string;
  status: "active" | "ongoing" | "completed";
  summary: string;
  focus: string[];
  artifacts: {
    label: string;
    type: "paper" | "benchmark" | "tool" | "dataset" | "report";
  }[];
}

export const RESEARCH: ResearchArea[] = [
  {
    id: "agent-security",
    title: "Agent Runtime Security",
    status: "active",
    summary:
      "Adversarial evaluation of tool-using AI agents over MCP — prompt injection, jailbreaking, and supply-chain attack paths against agent runtimes.",
    focus: [
      "Prompt injection",
      "Tool-use sandboxing",
      "MCP protocol security",
      "Defense benchmarks",
    ],
    artifacts: [
      {
        label: "AgentMesh: An OPA Policy Proxy for MCP Agent Traffic (ACSAC 2026 · Best Case Studies Presentation Award)",
        type: "paper",
      },
      {
        label: "AgentDefense-Bench: Security benchmarks for MCP agents",
        type: "benchmark",
      },
      {
        label: "Cross-LLM Generalization of Behavioral Backdoor Detection in AI Agent Supply Chains (arXiv:2511.19874 / JCSTS)",
        type: "paper",
      },
      { label: "AgentDefense-Bench (open source)", type: "tool" },
    ],
  },
  {
    id: "ai-supply-chain",
    title: "AI Supply-Chain Transparency",
    status: "active",
    summary:
      "Machine-readable AI bill-of-materials (AIBOM) generation aligned with OWASP — making model provenance, dependencies, and risk traceable.",
    focus: [
      "AIBOM standards",
      "Model provenance",
      "OWASP alignment",
      "Supply-chain risk",
    ],
    artifacts: [
      {
        label: "Building an AIBOM: AI supply-chain transparency",
        type: "paper",
      },
      { label: "AIBOM Generator (open source)", type: "tool" },
      { label: "OWASP AIBOM working-group contribution", type: "report" },
    ],
  },
  {
    id: "memory-systems",
    title: "Graph-Enhanced Memory for AI",
    status: "ongoing",
    summary:
      "Structured knowledge graphs for long-running agent memory — entities, temporal relationships, contradiction handling, and retrieval-aware recall.",
    focus: [
      "Temporal knowledge graphs",
      "Contradiction resolution",
      "RAG + graph hybrid",
      "Agent persistence",
    ],
    artifacts: [
      {
        label: "A graph-enhanced memory system for AI assistants",
        type: "paper",
      },
      { label: "Jarvis Cortex (open source)", type: "tool" },
    ],
  },
  {
    id: "federal-platform-ai",
    title: "Federal AI Platform Engineering",
    status: "ongoing",
    summary:
      "Patterns for running AI workloads in regulated environments — continuous ATO for AI, FedRAMP-aligned model deployment, and zero-trust agent infrastructure.",
    focus: [
      "cATO for AI",
      "FedRAMP + ML pipelines",
      "Zero-trust agents",
      "Compliance automation",
    ],
    artifacts: [
      {
        label: "Detecting False Assurance in Cloud Control Inheritance Using a Federated Compliance Integrity Graph (IEEE CLOUD 2026, pp. 473–482)",
        type: "paper",
      },
      { label: "cATO on Platform One: years to weeks", type: "paper" },
      { label: "Aegis: Federal AI proposal stack", type: "tool" },
    ],
  },
];

// --- Awards (elevated from sidebar bullets to structured data) ---

export interface Award {
  title: string;
  org: string;
  year: string;
  significance: string;
  icon: string;
}

export const AWARDS: Award[] = [
  {
    title: "Best Case Studies Presentation Award",
    org: "42nd IEEE ACSAC",
    year: "Dec 2026",
    significance:
      "Awarded December 11, 2026 for 'AgentMesh: An OPA Policy Proxy for MCP Agent Traffic' (sole author).",
    icon: "fas fa-trophy",
  },
  {
    title: "Second Place — ACT-IAC Hackathon 2026",
    org: "ACT-IAC",
    year: "2026",
    significance:
      "Built Argus, an agentic provider-fraud detection system designed for federal healthcare program integrity.",
    icon: "fas fa-trophy",
  },
  {
    title: "Project of the Year",
    org: "SECAF",
    year: "2024",
    significance:
      "Recognized for DoD Platform One PartyBus — national defense platform modernization supporting 400+ mission applications.",
    icon: "fas fa-trophy",
  },
  {
    title: "Platform One Selection",
    org: "USAF / DoD",
    year: "2021",
    significance:
      "Selected into the merit-based Platform One engineering team.",
    icon: "fas fa-flag-usa",
  },
  {
    title: "Operation Allies Refuge",
    org: "Federal Mission",
    year: "2021",
    significance:
      "Led platform operations supporting 124,334 evacuations — the largest evacuation in U.S. history — with zero incidents.",
    icon: "fas fa-plane-departure",
  },
  {
    title: "IEEE Senior Member",
    org: "IEEE",
    year: "2026",
    significance:
      "Elevated to IEEE Senior Member grade recognizing significant architectural leadership, published security research, and peer service.",
    icon: "fas fa-star",
  },
  {
    title: "Chief Architect Forum",
    org: "IASA Global",
    year: "2024–",
    significance:
      "Selected member of the global Chief Architect Forum — a community of distinguished enterprise architects.",
    icon: "fas fa-globe",
  },
];
