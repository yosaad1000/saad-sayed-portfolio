/**
 * All public copy for the site lives here.
 * Edit facts in this file. Do not add a phone number or a street address.
 */

export const person = {
  name: "Saad Sayed",
  given: "Saad",
  family: "Sayed",
  title: "AI Engineer",
  role: "R&D Engineer",
  company: "Qbits Labs",
  companyLegal: "Qbits Labs Private Limited",
  location: "Goa, India",
  workLocation: "Gurgaon, India",
  timeZone: "Asia/Kolkata",
  timeZoneLabel: "IST",
  email: "yosaad1000@gmail.com",
  github: "https://github.com/yosaad1000",
  githubHandle: "yosaad1000",
  linkedin: "https://www.linkedin.com/in/saad-sayed-24196627a",
  leetcode: "https://leetcode.com/u/user7163zi/",
  description:
    "Saad Sayed is an AI engineer and R&D engineer at Qbits Labs, working on LLM systems, RAG, agents, and document AI.",
} as const;

export const statement = {
  lines: [
    "Air-gapped code review.",
    "Layout-faithful documents.",
    "Benchmarks for coding agents.",
  ],
  detail: `${person.role} at ${person.company}, building LLM systems, RAG, and document AI. Based in ${person.location}.`,
} as const;

export const heroMeta = [
  { label: "NIT Goa · ECE", value: "GPA 8.27" },
  { label: "LeetCode", value: "400+ problems" },
  { label: "Qbits Labs", value: "Feb 2026 — Present" },
] as const;

export type Stat = { value: string; label: string };

export type Chapter = {
  id: string;
  name: string;
  kicker: string;
  summary: string;
  stats: Stat[];
  tools: string[];
  points: string[];
};

export type Role = {
  id: string;
  org: string;
  orgLegal?: string;
  title: string;
  location: string;
  start: string;
  end: string;
  summary: string;
  chapters?: Chapter[];
  points?: string[];
};

export const roles: Role[] = [
  {
    id: "qbits",
    org: "Qbits Labs",
    orgLegal: "Qbits Labs Private Limited",
    title: "R&D Engineer",
    location: "Gurgaon, India",
    start: "Feb 2026",
    end: "Present",
    summary:
      "Internal AI systems for code review, document editing, and an edge pathology microscope.",
    chapters: [
      {
        id: "qbitcode",
        name: "Qbitcode",
        kicker: "Internal · code review and security",
        summary:
          "An air-gapped AI code-review and vulnerability-audit platform on OpenCodeReview and opencode. Node.js, Python SAST, an OSV scanner, and a React UI, served by self-hosted vLLM instead of paid APIs.",
        stats: [
          { value: "1.2 GB", label: "SAST memory, down from 23.4 GB" },
          { value: "35–50%", label: "fewer files scanned after dedup" },
          { value: "~3.5–4 h", label: "scan at 8 workers, down from 11 h" },
        ],
        tools: [
          "OpenCodeReview",
          "opencode",
          "vLLM",
          "Qdrant",
          "Jina Code 1.5B",
          "React",
          "Docker",
        ],
        points: [
          "Estimated savings of $800–$1,400 per 50,000-file audit versus GPT-4o pricing.",
          "Layered cache: an mtime and size fast path, a SHA-256 findings cache, cross-folder reuse for identical files, and session checkpoints that resume an interrupted scan.",
          "A critical/high directive shortens completions from about 800 tokens to about 20 on clean code, cutting GPU inference time 25–40%.",
          "Runtime switching among Qwen2.5-Coder 7B, Qwen2.5-Coder 14B, and Qwen3-Coder 30B, with 12, 8, or 4 workers.",
          "RAG attribution over 206,000+ MITRE CWE and CVE vectors in Qdrant, embedded with Jina Code 1.5B, then checked by the model. Exports SARIF, CSV, and JSON. Feeds are GHSA, OSV, cve.org, and NVD, plus pre-collected datasets.",
          "Zero-copy memory-mapped FP16 vectors keep the same top-k results. Models, vector databases, and Docker images ship as an offline bundle for an air-gapped NVIDIA H100.",
        ],
      },
      {
        id: "qbitocr",
        name: "QbitOcr",
        kicker: "Proprietary · document editor and OCR",
        summary:
          "A full-stack AI document editor on React, Python, and PostgreSQL. A hybrid OCR architecture turns complex PDFs into editable documents that keep their layout.",
        stats: [],
        tools: ["React", "Python", "PostgreSQL", "vLLM", "Cloudflare Tunnels"],
        points: [
          "GPU OCR workers are decoupled from the CRUD services over Cloudflare Tunnels.",
          "A vLLM editing agent builds structures such as dynamic tables.",
          "Timeout detection and synthesized-history re-injection recover a dropped model session without losing the document context.",
        ],
      },
      {
        id: "edge",
        name: "Edge AI microscope",
        kicker: "Client work · proprietary",
        summary:
          "Co-built a robotic microscope — motors, a microcontroller, and a Raspberry Pi — that detects cancer cells and reads pathology slides.",
        stats: [
          { value: "4 s", label: "feature extraction, down from 172 s" },
          { value: "2.7×", label: "faster end to end" },
          { value: "95%", label: "of the cancerous heatmap layout at INT4" },
        ],
        tools: ["Raspberry Pi", "MemryX", "ResNet50", "CLAM", "INT4"],
        points: [
          "The analysis path is tissue segmentation, ResNet50 features, and CLAM attention heatmaps.",
          "Hybrid models are quantized to INT4 across a MemryX accelerator and the Pi CPU.",
          "MemryX cut feature extraction from 172 seconds to 4 seconds. The end-to-end run is 2.7 times faster.",
        ],
      },
    ],
  },
  {
    id: "jio",
    org: "Reliance Jio Infocomm Limited",
    title: "Data Science Intern",
    location: "Remote",
    start: "Jan 2023",
    end: "Mar 2023",
    summary:
      "Computer vision on CCTV footage and sentiment analysis on customer reviews.",
    points: [
      "CNN classification and YOLO detection pipelines to identify people in CCTV footage.",
      "NLP sentiment analysis on 100,000+ customer reviews, with cloud ML pipelines.",
    ],
  },
];

export type ProjectLink = { label: string; href: string };

export type Project = {
  slug: string;
  name: string;
  kicker: string;
  year: string;
  summary: string;
  metric: string;
  highlights: string[];
  stack: string[];
  links: ProjectLink[];
};

export const projects: Project[] = [
  {
    slug: "omnivibe",
    name: "Omnivibe",
    kicker: "Personal product · in development",
    year: "2025–",
    summary:
      "A prompt-to-animated-website builder. Coding agents write and run a Next.js app inside a sandbox. No public users yet.",
    metric: "No public users yet",
    highlights: [
      "Inngest Agent Kit agents write and run code in E2B sandboxes. The public repository describes the product as a platform to vibe-code animated websites.",
      "The app is Next.js and TypeScript, with tRPC, Prisma and PostgreSQL, and Clerk authentication.",
      "Direct dependencies also include the Google GenAI SDK. The resume describes tiered credit billing.",
      "A live domain, omnivibe.in, is listed on the repository. The product is still in development.",
    ],
    stack: [
      "Next.js",
      "TypeScript",
      "tRPC",
      "Prisma",
      "PostgreSQL",
      "Clerk",
      "Inngest Agent Kit",
      "E2B",
      "Google GenAI",
    ],
    links: [
      { label: "GitHub", href: "https://github.com/yosaad1000/Omnivibe" },
      { label: "omnivibe.in", href: "https://omnivibe.in" },
    ],
  },
  {
    slug: "codefactory",
    name: "CodeFactory",
    kicker: "Hackathon · agent evaluation",
    year: "2026",
    summary:
      "Turns a real repository into Harbor benchmark tasks for evaluating AI coding agents. A five-stage pipeline, then nine validation gates.",
    metric: "Nine validation gates",
    highlights: [
      "Stage 0 pins a commit. Stage 1 indexes the repo with no model call, then a read-only explorer agent writes a blueprint and citations are checked on disk.",
      "Stage 2 plans feature tasks from a controlled variation matrix and a critic screens them for rubric and leakage. Stage 3 builds the solution and the tests in two isolated git worktrees, so the test writer never sees the patch.",
      "Stage 4 compiles a Harbor task package. Stage 5 runs nine deterministic gates: six static, and three offline Docker fail-to-pass checks with networking disabled.",
      "Anything that can be computed without a model — file walks, symbols, commit pins, permissions, leakage checks, packaging — stays in Python, Git, and Docker. The CLI can route models through Anthropic, Gemini, or OpenRouter.",
      "A single-file prototype, pipeline.py, generates an earlier Harbor package shape with no third-party Python dependencies.",
    ],
    stack: ["Python", "Docker", "Git", "Harbor", "Typer"],
    links: [{ label: "GitHub", href: "https://github.com/yosaad1000/CodeFactory" }],
  },
  {
    slug: "acadion",
    name: "Acadion",
    kicker: "Self-employed · 2024 — present",
    year: "2024–",
    summary:
      "Face-recognition attendance for classes. Teachers upload a group photo. Students enroll with an invite code.",
    metric: "About 97% recognition accuracy",
    highlights: [
      "FastAPI, React, TypeScript, Supabase, Pinecone, and OpenCV, packaged with Docker. The resume places the deployment on AWS EC2.",
      "Check-in went from about 5 minutes to about 10 seconds. Recognition accuracy is about 97%, with about 15% fewer false positives.",
      "A Flask-to-FastAPI migration made queries about 30% faster.",
      "The repository describes JWT roles for teachers, students, and administrators, multi-face detection, and a student portal for face registration and attendance history.",
    ],
    stack: [
      "FastAPI",
      "React",
      "TypeScript",
      "Supabase",
      "Pinecone",
      "OpenCV",
      "Docker",
      "AWS EC2",
    ],
    links: [{ label: "GitHub", href: "https://github.com/yosaad1000/Acadion" }],
  },
  {
    slug: "intelligent-lms",
    name: "Intelligent LMS Agent",
    kicker: "AWS hackathon",
    year: "2025",
    summary:
      "A learning agent on Amazon Bedrock AgentCore and LangGraph, with retrieval, document extraction, and speech.",
    metric: "About 80% lower vector-storage cost",
    highlights: [
      "LangGraph routes intents. Retrieval-augmented chat cites a knowledge base. Amazon Textract reads documents and Amazon Transcribe handles speech.",
      "Pinecone was chosen over OpenSearch Serverless for about 80% lower projected vector-storage cost.",
      "The repository also describes voice-interview analysis, document summarization, and learning-progress views for teachers.",
    ],
    stack: [
      "Python",
      "LangGraph",
      "Bedrock AgentCore",
      "Textract",
      "Transcribe",
      "Pinecone",
      "TypeScript",
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/yosaad1000/intelligent-lms-agent",
      },
    ],
  },
  {
    slug: "codeflow",
    name: "Codeflow",
    kicker: "VS Code extension",
    year: "2026",
    summary:
      "A local architecture explorer for the active workspace. It reads source on disk and draws the map inside VS Code. No separate server.",
    metric: "No separate server",
    highlights: [
      "Analyzes JavaScript, TypeScript, Python, and common source and configuration files. Generated folders are skipped. Limits are 2,500 files, 30 MB total, and 1 MB per file.",
      "Import links that resolve inside the workspace are marked verified. Function-call links, directory groupings, and flow summaries are labeled as inferred.",
      "Commands cover architecture, callers, callees, and the current function. An optional Anthropic key is stored in VS Code SecretStorage, not in settings or source.",
      "Tests cover the analyzer, the explorer tree, workspace collection, source ranges, and webview security.",
    ],
    stack: ["JavaScript", "VS Code", "Node.js"],
    links: [{ label: "GitHub", href: "https://github.com/yosaad1000/Codeflow" }],
  },
  {
    slug: "companion-care",
    name: "Companion Care",
    kicker: "Team lead · 2024",
    year: "2024",
    summary:
      "Skin-disease classification. The resume records a DINOv2 model at 94% across 36 diseases, deployed with Docker on AWS EC2.",
    metric: "94% across 36 diseases",
    highlights: [
      "Team lead. Fine-tuned DINOv2 to 94% accuracy across 36 skin diseases and deployed it with Docker on AWS EC2.",
      "The public skin-disease-app repository is a FastAPI service: it classifies an uploaded image with a DINOv2 vision model, returns the top probabilities, and highlights the region with OpenCV. A Dockerfile is included.",
    ],
    stack: ["Python", "FastAPI", "PyTorch", "DINOv2", "OpenCV", "Docker", "AWS EC2"],
    links: [
      { label: "GitHub", href: "https://github.com/yosaad1000/skin-disease-app" },
    ],
  },
];

export type SideProject = {
  name: string;
  href: string;
  note: string;
};

export const sideProjects: SideProject[] = [
  {
    name: "CLAM pipeline",
    href: "https://github.com/yosaad1000/clam_pipeline-",
    note: "Camelyon16 whole-slide tumor detection: tissue segmentation, ResNet50 patch features, and CLAM attention heatmaps.",
  },
  {
    name: "FitSense AI",
    href: "https://github.com/yosaad1000/FitSense-AI",
    note: "A gamified fitness app on Next.js and Supabase, with generative workout plans and meal logging, including barcode lookup through Open Food Facts.",
  },
  {
    name: "ghostwriter",
    href: "https://github.com/yosaad1000/ghostwriter",
    note: "A local Python tool. A hotkey sends highlighted text to Ollama and types the reply into the focused window. MIT license.",
  },
  {
    name: "Attendify",
    href: "https://github.com/yosaad1000/Attendify",
    note: "A school management codebase. The repository description calls it a Flask backend for a smart attendance system, used for testing.",
  },
  {
    name: "Autonomous driving studies",
    href: "https://github.com/yosaad1000/autonomous-driving-system",
    note: "Lane detection with OpenCV, a traffic-sign CNN, a regression notebook, and behavioral cloning against the Udacity simulator.",
  },
  {
    name: "Business web apps",
    href: "https://github.com/yosaad1000/business-web-apps",
    note: "A set of React and Spring Boot apps: invoices, employees, a quiz, a job board, and a small ERP.",
  },
];

export const education = {
  school: "NIT Goa",
  degree: "B.Tech, Electronics and Communication Engineering",
  gpa: "8.27",
  start: "Aug 2021",
  end: "May 2025",
} as const;

export const achievements = [
  {
    value: "400+",
    label: "LeetCode problems",
    href: person.leetcode,
  },
  {
    value: "1st",
    label: "SPIE Ideathon 2024",
  },
  {
    value: "Qualified",
    label: "GATE 2025, Data Science and AI",
  },
  {
    value: "300+",
    label: "SPECTRA Tech Club, as President",
  },
] as const;

export const skillGroups = [
  {
    label: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "SQL", "C/C++"],
  },
  {
    label: "ML and LLM",
    items: [
      "PyTorch",
      "TensorFlow",
      "scikit-learn",
      "vLLM",
      "RAG",
      "LangGraph",
      "LangChain",
      "Inngest Agent Kit",
      "Qdrant",
      "Pinecone",
      "FAISS",
      "OpenCV",
      "YOLO",
      "OCR",
      "INT4 quantization",
      "ONNX",
      "MemryX",
      "CUDA",
    ],
  },
  {
    label: "Backend and infra",
    items: [
      "FastAPI",
      "Flask",
      "Node.js",
      "tRPC",
      "Next.js",
      "React",
      "PostgreSQL",
      "Prisma",
      "Supabase",
      "MongoDB",
      "AWS EC2",
      "Bedrock AgentCore",
      "Textract",
      "Transcribe",
      "Docker",
      "Kubernetes",
    ],
  },
  {
    label: "Tools",
    items: ["Git", "GitHub Actions", "Linux", "Cloudflare Tunnels", "Vercel", "Jupyter"],
  },
] as const;

/** Circles and the about portrait use the wide square at public/saad.jpg. */
export const photo = {
  src: "/saad.jpg",
  alt: "Saad Sayed",
  position: "56% 45%",
  portraitSrc: "/saad.jpg",
  portraitAlt: "Saad Sayed in a mountain meadow",
  portraitPosition: "56% 42%",
  monogram: "SS",
} as const;

export const hero = {
  eyebrow: "AI Engineer · R&D",
  place: "(Goa — 2026)",
  greeting: "Hey, I’m",
  roleLine: "An AI Engineer from Goa.",
  blurb:
    "I build LLM systems, RAG, agents, and document AI as an R&D engineer at Qbits Labs.",
} as const;

export const stats = [
  { value: projects.length, suffix: "", label: "Selected projects", decimals: 0 },
  {
    value: projects.length + sideProjects.length,
    suffix: "",
    label: "Public repositories",
    decimals: 0,
  },
  { value: 400, suffix: "+", label: "LeetCode problems", decimals: 0 },
  { value: 8.27, suffix: "", label: "NIT Goa GPA", decimals: 2 },
] as const;

export const techStrip = [
  "Python",
  "TypeScript",
  "PyTorch",
  "vLLM",
  "RAG",
  "FastAPI",
  "Next.js",
  "React",
  "Docker",
  "Qdrant",
  "LangGraph",
  "OpenCV",
] as const;

export const services = [
  {
    name: "LLM Systems",
    summary:
      "Air-gapped review, retrieval, and agents served by self-hosted models instead of paid APIs.",
    tags: ["RAG", "vLLM", "Agents", "Qdrant"],
  },
  {
    name: "Document AI",
    summary:
      "Hybrid OCR that turns complex PDFs into editable documents and keeps their layout.",
    tags: ["OCR", "Layout", "PostgreSQL", "React"],
  },
  {
    name: "Computer Vision",
    summary:
      "Detection, recognition, and pathology models, from CCTV pipelines to slide heatmaps.",
    tags: ["OpenCV", "YOLO", "DINOv2", "CLAM"],
  },
  {
    name: "Agent Evaluation",
    summary:
      "Harbor tasks from real repositories, with static checks and offline fail-to-pass gates.",
    tags: ["Harbor", "Docker", "Python", "Git"],
  },
  {
    name: "Full-stack Apps",
    summary:
      "Product surfaces on Next.js, React, FastAPI, and PostgreSQL, packaged with Docker.",
    tags: ["Next.js", "FastAPI", "TypeScript", "AWS EC2"],
  },
  {
    name: "Edge AI",
    summary:
      "Quantized models on a Raspberry Pi and a MemryX accelerator for slide analysis.",
    tags: ["INT4", "MemryX", "ResNet50", "Raspberry Pi"],
  },
] as const;

export const practices = [
  {
    name: "Air-gapped code review.",
    detail:
      "Qbitcode runs on self-hosted vLLM, with SAST, an OSV scanner, and SARIF export for offline audits.",
  },
  {
    name: "Layout-faithful documents.",
    detail:
      "QbitOcr keeps PDF structure through hybrid OCR, then lets a vLLM editing agent rebuild tables.",
  },
  {
    name: "Benchmarks for coding agents.",
    detail:
      "CodeFactory turns a pinned repository into Harbor tasks and nine validation gates.",
  },
] as const;

export const navigation = [
  { href: "/#home", label: "Home" },
  { href: "/#work", label: "Work" },
  { href: "/#about", label: "About" },
  { href: "/#experience", label: "Experience" },
  { href: "/#contact", label: "Contact" },
] as const;

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  jobTitle: person.role,
  email: `mailto:${person.email}`,
  url: person.github,
  homeLocation: { "@type": "Place", name: person.location },
  worksFor: { "@type": "Organization", name: person.companyLegal },
  alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
  sameAs: [person.github, person.linkedin, person.leetcode],
};
