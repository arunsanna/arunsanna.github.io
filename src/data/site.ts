// Central site content constants. One canonical tagline, one source of truth for
// brand/contact data so we never drift across <title>, hero, and about again.
export const SITE = {
  name: "Arun Sanna",
  // The canonical positioning line — used in <title>, hero, and structured data.
  tagline: "Enterprise AI Architect & Security Researcher",
  valueProp:
    "Lead architect and security researcher transforming federal agencies and private-sector teams with policy-enforced agentic AI, secure cloud platforms, and peer-reviewed research.",
  description:
    "Enterprise AI Architect at Precise Software Solutions, supporting CMS, FDA, and the Department of Labor. Security researcher whose work also spans U.S. Air Force Platform One (DoD) and private-sector teams — ACSAC 2026 Best Case Studies Presentation Award winner, IEEE Senior Member, and open-source AI security builder.",
  url: "https://arunsanna.com",
  email: "arun.sanna@ieee.org",
  resume: "/about",
  social: {
    github: "https://github.com/arunsanna",
    githubHandle: "arunsanna",
    linkedin: "https://linkedin.com/in/arunsanna",
    linkedinHandle: "in/arunsanna",
    scholar: "https://scholar.google.com/citations?user=PPqmZPYAAAAJ&hl=en",
    scholarLabel: "Google Scholar",
    orcid: "https://orcid.org/0009-0003-5131-2688",
    orcidHandle: "0009-0003-5131-2688",
  },
  // Quantified proof shown in the hero (verifiable from public record).
  stats: [
    { value: "10+", label: "Years shipping" },
    { value: "400+", label: "Apps on Platform One" },
    { value: "124K", label: "Lives supported" },
  ],
  // Federal missions and advisory sectors — where the work ships, not who employs him.
  shippedAt: [
    "USAF Platform One",
    "CMS",
    "FDA",
    "Department of Labor",
    "Private Sector",
  ],
  impactProof: [
    "U.S. Air Force Platform One (DoD): Lead Architect on secure patterns supporting 400+ mission applications",
    "Operation Allies Refuge: platform operations supporting 124,334 evacuations with zero security incidents",
    "CMS (AI Liaison / Lead Security Engineer) and FDA (Enterprise AI Engineer & AI Architect): accelerating cloud modernization with 40% cost reduction",
    "Department of Labor: Enterprise AI Architect transforming agency operations with agentic applications",
  ],
  currentFocus: [
    "Policy-enforced agentic AI and MCP security proxies (AgentMesh)",
    "Federal-grade platform engineering and continuous compliance for AI systems",
    "Peer-reviewed AI security research, technical writing, and private-sector advisory",
  ],
} as const;

export type SiteStat = (typeof SITE.stats)[number];
