// Typed credentials data model — single source of truth for Certifications.astro,
// Hero.astro live telemetry, and automated tests.
//
// Standing rule (#28 / #33): do not publish unconfirmed dates or Verify URLs.
// Every active certification explicitly marks `verificationStatus: 'confirmed' | 'pending'`.
// Early-career archive credentials never display a "verified" badge.

export type CertVendorId =
  | "aws"
  | "azure"
  | "gcp"
  | "ai"
  | "cncf"
  | "nvidia"
  | "palantir"
  | "archive";

export type CertDomain = "cloud" | "ai" | "architecture" | "platform";

export type CertTier = "flagship" | "active" | "archive";

export type VerificationStatus = "confirmed" | "pending";

export interface Certification {
  id: string;
  title: string;
  shortTitle?: string;
  provider: string;
  vendor: CertVendorId;
  level: string;
  icon: string;
  tier: CertTier;
  domains: CertDomain[];
  verificationStatus?: VerificationStatus;
  /** Optional — include ONLY when explicitly confirmed. */
  issued?: string;
  /** Optional — include ONLY when explicitly confirmed. */
  verifyUrl?: string;
  /** Optional extra search terms (e.g. abbreviations) for the explorer and Cmd+K. */
  keywords?: string;
  /** Sort priority within Featured order (lower = earlier). */
  order: number;
}

export interface DomainFilter {
  id: "all" | CertDomain;
  label: string;
}

export const CERT_DOMAINS: DomainFilter[] = [
  { id: "all", label: "All domains" },
  { id: "cloud", label: "Cloud" },
  { id: "ai", label: "AI & Data" },
  { id: "architecture", label: "Architecture" },
  { id: "platform", label: "Platform & Ops" },
];

export const VENDOR_META: Record<
  CertVendorId,
  { label: string; cssVar: string }
> = {
  gcp: { label: "Google Cloud", cssVar: "var(--vendor-gcp)" },
  aws: { label: "AWS", cssVar: "var(--vendor-aws)" },
  azure: { label: "Microsoft Azure", cssVar: "var(--vendor-azure)" },
  ai: { label: "Anthropic", cssVar: "var(--vendor-ai)" },
  cncf: { label: "CNCF", cssVar: "var(--vendor-cncf)" },
  nvidia: { label: "NVIDIA", cssVar: "var(--vendor-nvidia)" },
  palantir: { label: "Palantir", cssVar: "var(--vendor-palantir)" },
  archive: { label: "Early-Career Archive", cssVar: "var(--vendor-archive)" },
};

export const CERTIFICATIONS: Certification[] = [
  // --- Flagship spotlight row ---
  {
    id: "gcp-pca",
    title: "Google Cloud Professional Cloud Architect",
    shortTitle: "Professional Cloud Architect",
    provider: "Google Cloud",
    vendor: "gcp",
    level: "Professional",
    icon: "google",
    tier: "flagship",
    domains: ["cloud", "architecture"],
    verificationStatus: "confirmed",
    order: 1,
  },
  {
    id: "gcp-pmle",
    title: "Google Cloud Professional Machine Learning Engineer",
    shortTitle: "Professional ML Engineer",
    provider: "Google Cloud",
    vendor: "gcp",
    level: "Professional",
    icon: "google",
    tier: "flagship",
    domains: ["ai", "cloud"],
    // Exam passed Dec 18, 2026 (#37); Credly badge acceptance confirmed by Arun (#38).
    // No verifyUrl is set until Arun supplies the public link.
    verificationStatus: "confirmed",
    issued: "Dec 18, 2026",
    keywords: "ml machine learning",
    order: 2,
  },
  {
    id: "aws-sap",
    title: "AWS Certified Solutions Architect – Professional",
    shortTitle: "AWS Solutions Architect",
    provider: "Amazon Web Services",
    vendor: "aws",
    level: "Professional",
    icon: "aws",
    tier: "flagship",
    domains: ["cloud", "architecture"],
    verificationStatus: "confirmed",
    order: 3,
  },
  {
    id: "azure-sae",
    title: "Microsoft Certified: Azure Solutions Architect Expert",
    shortTitle: "Azure Solutions Architect",
    provider: "Microsoft Azure",
    vendor: "azure",
    level: "Expert",
    icon: "microsoft",
    tier: "flagship",
    domains: ["cloud", "architecture"],
    verificationStatus: "confirmed",
    order: 4,
  },
  {
    id: "claude-architect-pro",
    title: "Claude Certified Architect – Professional",
    shortTitle: "Claude Certified Architect",
    provider: "Anthropic",
    vendor: "ai",
    level: "Professional",
    icon: "anthropic",
    tier: "flagship",
    domains: ["ai", "architecture"],
    verificationStatus: "confirmed",
    order: 5,
  },
  {
    id: "cncf-cka",
    title: "Certified Kubernetes Administrator (CKA)",
    shortTitle: "Kubernetes Administrator",
    provider: "CNCF",
    vendor: "cncf",
    level: "Administrator",
    icon: "kubernetes",
    tier: "flagship",
    domains: ["platform", "cloud"],
    verificationStatus: "confirmed",
    order: 6,
  },
  {
    id: "nvidia-ai-infra",
    title: "NVIDIA-Certified Associate: AI Infrastructure and Operations",
    shortTitle: "AI Infrastructure and Operations",
    provider: "NVIDIA",
    vendor: "nvidia",
    level: "Associate",
    icon: "nvidia",
    tier: "flagship",
    domains: ["ai", "platform"],
    verificationStatus: "confirmed",
    order: 7,
  },

  // --- Additional active credentials ---
  {
    id: "palantir-foundry-expert",
    title: "Palantir Certified Foundry Expert",
    shortTitle: "Foundry Expert",
    provider: "Palantir",
    vendor: "palantir",
    level: "Expert",
    icon: "palantir",
    tier: "active",
    domains: ["ai", "platform", "architecture"],
    verificationStatus: "confirmed",
    order: 8,
  },
  {
    id: "aws-cloudops-assoc",
    title: "AWS Certified CloudOps Engineer – Associate",
    shortTitle: "AWS CloudOps Engineer",
    provider: "Amazon Web Services",
    vendor: "aws",
    level: "Associate",
    icon: "aws",
    tier: "active",
    domains: ["cloud", "platform"],
    verificationStatus: "confirmed",
    order: 9,
  },
  {
    id: "azure-admin-assoc",
    title: "Microsoft Certified: Azure Administrator Associate",
    shortTitle: "Azure Administrator",
    provider: "Microsoft Azure",
    vendor: "azure",
    level: "Associate",
    icon: "microsoft",
    tier: "active",
    domains: ["cloud", "platform"],
    verificationStatus: "confirmed",
    order: 10,
  },
  {
    id: "azure-ai-agent-builder-assoc",
    title: "Microsoft Certified: AI Agent Builder Associate",
    shortTitle: "AI Agent Builder",
    provider: "Microsoft",
    vendor: "azure",
    level: "Associate",
    icon: "microsoft",
    tier: "active",
    domains: ["ai"],
    verificationStatus: "confirmed",
    order: 11,
  },
  {
    id: "azure-cloud-ai-security-assoc",
    title: "Microsoft Certified: Cloud and AI Security Engineer Associate",
    shortTitle: "Cloud and AI Security Engineer",
    provider: "Microsoft",
    vendor: "azure",
    level: "Associate",
    icon: "microsoft",
    tier: "active",
    domains: ["cloud", "ai"],
    verificationStatus: "confirmed",
    order: 12,
  },

  // --- Early-career archive (intentionally no "verified" badge) ---
  {
    id: "ibm-websphere-dev",
    title: "IBM WebSphere Developer",
    provider: "IBM",
    vendor: "archive",
    level: "Associate Developer",
    icon: "server",
    tier: "archive",
    domains: ["platform"],
    order: 101,
  },
  {
    id: "ibm-rad-websphere",
    title: "IBM Rational Application Developer",
    provider: "IBM",
    vendor: "archive",
    level: "WebSphere V6.0",
    icon: "code",
    tier: "archive",
    domains: ["platform"],
    order: 102,
  },
  {
    id: "ibm-db2-fundamentals",
    title: "IBM DB2 Database Fundamentals",
    provider: "IBM",
    vendor: "archive",
    level: "Academic Associate",
    icon: "database",
    tier: "archive",
    domains: ["platform"],
    order: 103,
  },
  {
    id: "microsoft-mcts",
    title: "Microsoft Technology Specialist (MCTS)",
    provider: "Microsoft",
    vendor: "archive",
    level: "Specialist",
    icon: "microsoft",
    tier: "archive",
    domains: ["platform"],
    order: 104,
  },
];

export const FLAGSHIP_CERTIFICATIONS = CERTIFICATIONS.filter(
  (c) => c.tier === "flagship",
).sort((a, b) => a.order - b.order);

export const ACTIVE_CERTIFICATIONS = CERTIFICATIONS.filter(
  (c) => c.tier !== "archive",
).sort((a, b) => a.order - b.order);

export const ARCHIVE_CERTIFICATIONS = CERTIFICATIONS.filter(
  (c) => c.tier === "archive",
).sort((a, b) => a.order - b.order);

/** Lower-cased search haystack shared by the Credentials Hub explorer and tests. */
export const certSearchHaystack = (c: Certification): string =>
  [c.title, c.provider, c.level, c.domains.join(" "), c.vendor, c.keywords ?? ""]
    .join(" ")
    .trim()
    .toLowerCase();

export const ACTIVE_VENDORS: { id: CertVendorId; label: string; count: number }[] =
  Array.from(
    ACTIVE_CERTIFICATIONS.reduce((map, cert) => {
      map.set(cert.vendor, (map.get(cert.vendor) ?? 0) + 1);
      return map;
    }, new Map<CertVendorId, number>()),
  ).map(([id, count]) => ({
    id,
    label: VENDOR_META[id].label,
    count,
  }));

// --- Memberships & Peer Service (multi-card strip) ---

export interface MembershipService {
  id: string;
  title: string;
  organization: string;
  category: "Membership" | "Judging" | "Peer Review" | "Standards";
  detail: string;
  status?: string;
  icon: string;
}

export const MEMBERSHIPS_AND_SERVICE: MembershipService[] = [
  {
    id: "ieee-senior-member",
    title: "IEEE Senior Member",
    organization: "IEEE",
    category: "Membership",
    detail:
      "Elevated grade recognizing significant technical performance, architectural leadership, and professional service.",
    status: "Senior Member",
    icon: "award",
  },
  {
    id: "ieee-senior-member-panel",
    title: "IEEE Senior Member Panel Reviewer",
    organization: "IEEE Admission and Advancement Committee",
    category: "Peer Review",
    detail:
      "Panel reviewer for IEEE Senior Member elevation applications (Nov 2026).",
    status: "Completed Nov 2026",
    icon: "file",
  },
  {
    id: "iasa-chief-architect",
    title: "Chief Architect Forum",
    organization: "IASA Global",
    category: "Membership",
    detail:
      "Selective global community of distinguished enterprise architects advancing architecture standards and best practices.",
    status: "Member",
    icon: "users",
  },
  {
    id: "irex-csp-2027",
    title: "IREX CSP 2027 Selection Committee",
    organization: "IREX",
    category: "Judging",
    detail:
      "Selection committee evaluator for the Community Solutions Program 2027 cohort (evaluations completed Dec 13, 2026).",
    status: "Completed Dec 2026",
    icon: "shield",
  },
  {
    id: "big-innovation-2026",
    title: "BIG Innovation Awards Judge",
    organization: "Business Intelligence Group",
    category: "Judging",
    detail:
      "Independent industry judge evaluating enterprise and AI innovation nominations (evaluations completed Dec 14, 2026).",
    status: "Completed Dec 2026",
    icon: "award",
  },
  {
    id: "www-2027-reviewer",
    title: "WWW 2027 Reviewer",
    organization: "The Web Conference (WWW 2027)",
    category: "Peer Review",
    detail:
      "Reviewer for The Web Conference 2027 (accepted Nov 17, 2026).",
    status: "Reviewer",
    icon: "file",
  },
  {
    id: "acm-taisap-reviewer",
    title: "ACM TAISAP Reviewer",
    organization: "ACM Transactions on AI Security and Privacy",
    category: "Peer Review",
    detail:
      "Reviewer for ACM Transactions on AI Security and Privacy (confirmed Dec 22, 2026).",
    status: "Reviewer",
    icon: "file",
  },
  {
    id: "acm-certified-reviewer",
    title: "ACM Certified Reviewer",
    organization: "ACM",
    category: "Peer Review",
    detail:
      "Certified peer reviewer supporting computing and security conference technical program evaluation.",
    status: "Certified",
    icon: "certificate",
  },
  {
    id: "owasp-aibom",
    title: "OWASP AIBOM Working Group",
    organization: "OWASP",
    category: "Standards",
    detail:
      "Contributor to AI Bill of Materials (AIBOM) working-group standards for model provenance and supply-chain transparency.",
    status: "Contributor",
    icon: "shield",
  },
];

export const CERT_STATS = {
  activeCount: ACTIVE_CERTIFICATIONS.length,
  flagshipCount: FLAGSHIP_CERTIFICATIONS.length,
  vendorCount: ACTIVE_VENDORS.length,
  archiveCount: ARCHIVE_CERTIFICATIONS.length,
  serviceCount: MEMBERSHIPS_AND_SERVICE.length,
} as const;
