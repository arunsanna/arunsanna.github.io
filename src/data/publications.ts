// Published peer-reviewed research papers and academic profiles (#29).
// Exact display order: ACSAC 2026 -> IEEE CLOUD 2026 -> arXiv:2511.19874 / JCSTS.

export interface Publication {
  id: string;
  index: string;
  title: string;
  venue: string;
  venueShort: string;
  date: string;
  track: string;
  authorship: string;
  soleAuthor: boolean;
  award?: string;
  summary: string;
  tags: string[];
  url?: string;
  urlLabel?: string;
  arxivId?: string;
  bibtex: string;
  ieeeCitation: string;
}

export const PUBLICATIONS: Publication[] = [
  {
    id: "agentmesh-acsac-2026",
    index: "P01",
    title: "AgentMesh: An OPA Policy Proxy for MCP Agent Traffic",
    venue:
      "42nd IEEE Annual Computer Security Applications Conference (ACSAC 2026) — Case Studies",
    venueShort: "ACSAC 2026",
    date: "Dec 2026",
    track: "Case Studies",
    authorship: "Arun Sanna (Sole Author)",
    soleAuthor: true,
    award: "Best Case Studies Presentation Award · Dec 11, 2026",
    summary:
      "An Open Policy Agent (OPA) enforcement proxy interposed on Model Context Protocol (MCP) agent traffic, delivering deterministic authorization, tool-call mediation, and auditable policy boundaries for production agentic systems.",
    tags: ["MCP Security", "OPA", "Agentic AI", "Policy Proxy"],
    bibtex: `@inproceedings{sanna2026agentmesh,
  author    = {Sanna, Arun},
  title     = {AgentMesh: An OPA Policy Proxy for MCP Agent Traffic},
  booktitle = {Proceedings of the 42nd IEEE Annual Computer Security Applications Conference (ACSAC 2026), Case Studies},
  year      = {2026},
  month     = dec,
  note      = {Best Case Studies Presentation Award}
}`,
    ieeeCitation:
      'A. Sanna, "AgentMesh: An OPA Policy Proxy for MCP Agent Traffic," in Proc. 42nd IEEE Annual Computer Security Applications Conference (ACSAC 2026), Case Studies, Dec. 2026. (Best Case Studies Presentation Award).',
  },
  {
    id: "federated-compliance-integrity-graph-ieee-cloud-2026",
    index: "P02",
    title:
      "Detecting False Assurance in Cloud Control Inheritance Using a Federated Compliance Integrity Graph",
    venue:
      "IEEE International Conference on Cloud Computing (IEEE CLOUD 2026) — Regular Full Paper, pp. 473–482",
    venueShort: "IEEE CLOUD 2026",
    date: "2026",
    track: "Regular Full Paper · pp. 473–482",
    authorship: "Arun Sanna (Single Author)",
    soleAuthor: true,
    summary:
      "A graph-based verification model that uncovers hidden gaps and false assurance across inherited cloud security controls in federated and regulated enterprise architectures.",
    tags: ["Cloud Security", "Control Inheritance", "Compliance Graphs", "FedRAMP / cATO"],
    bibtex: `@inproceedings{sanna2026federated,
  author    = {Sanna, Arun},
  title     = {Detecting False Assurance in Cloud Control Inheritance Using a Federated Compliance Integrity Graph},
  booktitle = {Proceedings of the IEEE International Conference on Cloud Computing (IEEE CLOUD 2026)},
  pages     = {473--482},
  year      = {2026}
}`,
    ieeeCitation:
      'A. Sanna, "Detecting False Assurance in Cloud Control Inheritance Using a Federated Compliance Integrity Graph," in Proc. IEEE International Conference on Cloud Computing (IEEE CLOUD 2026), 2026, pp. 473–482.',
  },
  {
    id: "cross-llm-backdoor-detection-2025",
    index: "P03",
    title:
      "Cross-LLM Generalization of Behavioral Backdoor Detection in AI Agent Supply Chains",
    venue:
      "arXiv:2511.19874 · Peer-reviewed in Journal of Computer Science and Technology Studies (JCSTS)",
    venueShort: "arXiv / JCSTS",
    date: "2025",
    track: "Peer-Reviewed Journal & Preprint",
    authorship: "Arun Sanna",
    soleAuthor: true,
    summary:
      "Evaluates behavioral backdoor detection methods across distinct LLM families to harden AI agent supply chains against stealth trigger-based compromises.",
    tags: ["AI Supply Chain", "Backdoor Detection", "Cross-LLM Evaluation"],
    url: "https://arxiv.org/abs/2511.19874",
    urlLabel: "arXiv:2511.19874",
    arxivId: "2511.19874",
    bibtex: `@article{sanna2025backdoor,
  author  = {Sanna, Arun},
  title   = {Cross-LLM Generalization of Behavioral Backdoor Detection in AI Agent Supply Chains},
  journal = {Journal of Computer Science and Technology Studies (JCSTS)},
  year    = {2025},
  eprint  = {2511.19874},
  archivePrefix = {arXiv}
}`,
    ieeeCitation:
      'A. Sanna, "Cross-LLM Generalization of Behavioral Backdoor Detection in AI Agent Supply Chains," Journal of Computer Science and Technology Studies (JCSTS), 2025, arXiv:2511.19874.',
  },
];

export const RESEARCH_PROFILES = [
  {
    id: "scholar",
    label: "Google Scholar",
    handle: "PPqmZPYAAAAJ",
    href: "https://scholar.google.com/citations?user=PPqmZPYAAAAJ&hl=en",
    icon: "scholar",
  },
  {
    id: "orcid",
    label: "ORCID",
    handle: "0009-0003-5131-2688",
    href: "https://orcid.org/0009-0003-5131-2688",
    icon: "orcid",
  },
] as const;
