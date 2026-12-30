import {
  achievements,
  education,
  person,
  projects,
  roles,
  sideProjects,
  skillGroups,
  statement,
} from "@/data/site";

export type BookBlock =
  | { kind: "kicker"; text: string }
  | { kind: "title"; text: string }
  | { kind: "body"; text: string }
  | { kind: "bullet"; text: string }
  | { kind: "doodle"; id: string }
  | { kind: "links"; items: { label: string; href: string }[] };

export type BookPage = {
  id: string;
  label: string;
  blocks: BookBlock[];
};

const qbits = roles[0];
const jio = roles[1];

function chapterPages(): BookPage[] {
  const pages: BookPage[] = [];
  for (const chapter of qbits.chapters ?? []) {
    pages.push({
      id: chapter.id,
      label: chapter.name,
      blocks: [
        { kind: "kicker", text: chapter.kicker },
        { kind: "title", text: chapter.name },
        { kind: "body", text: chapter.summary },
        ...chapter.stats.map((stat) => ({
          kind: "bullet" as const,
          text: `${stat.value} — ${stat.label}`,
        })),
        ...chapter.points.slice(0, 4).map((point) => ({
          kind: "bullet" as const,
          text: point,
        })),
        { kind: "body", text: chapter.tools.join(" · ") },
        {
          kind: "doodle",
          id:
            chapter.id === "edge"
              ? "brainCircuit"
              : chapter.id === "qbitocr"
                ? "bookStack"
                : "laptop",
        },
      ],
    });
  }
  return pages;
}

function projectPages(): BookPage[] {
  return projects.map((project) => ({
    id: project.slug,
    label: project.name,
    blocks: [
      { kind: "kicker", text: `${project.kicker} · ${project.year}` },
      { kind: "title", text: project.name },
      { kind: "body", text: project.summary },
      ...project.highlights.slice(0, 3).map((highlight) => ({
        kind: "bullet" as const,
        text: highlight,
      })),
      { kind: "body", text: project.stack.join(" · ") },
      {
        kind: "links",
        items: project.links,
      },
      {
        kind: "doodle",
        id:
          project.slug === "acadion"
            ? "faceScan"
            : project.slug === "omnivibe"
              ? "rocket"
              : project.slug === "codefactory"
                ? "starCluster"
                : "laptop",
      },
    ],
  }));
}

export const bookPages: BookPage[] = [
  {
    id: "title",
    label: "Title",
    blocks: [
      { kind: "kicker", text: person.title },
      { kind: "title", text: person.name },
      {
        kind: "body",
        text: `${person.role} at ${person.company}. Based in ${person.location}.`,
      },
      { kind: "body", text: person.description },
      { kind: "doodle", id: "marginFlourish" },
    ],
  },
  {
    id: "about",
    label: "About",
    blocks: [
      { kind: "kicker", text: "What I do" },
      { kind: "title", text: "A few lines" },
      ...statement.lines.map((line) => ({ kind: "body" as const, text: line })),
      { kind: "body", text: statement.detail },
      { kind: "doodle", id: "coffeeCup" },
    ],
  },
  {
    id: "work",
    label: "Work",
    blocks: [
      { kind: "kicker", text: `${qbits.start} — ${qbits.end}` },
      { kind: "title", text: qbits.org },
      { kind: "body", text: `${qbits.title}, ${qbits.location}.` },
      { kind: "body", text: qbits.summary },
      { kind: "doodle", id: "laptop" },
    ],
  },
  ...chapterPages(),
  {
    id: "jio",
    label: jio.org,
    blocks: [
      { kind: "kicker", text: `${jio.start} — ${jio.end}` },
      { kind: "title", text: jio.org },
      { kind: "body", text: `${jio.title}, ${jio.location}.` },
      { kind: "body", text: jio.summary },
      ...(jio.points ?? []).map((point) => ({
        kind: "bullet" as const,
        text: point,
      })),
    ],
  },
  {
    id: "projects",
    label: "Projects",
    blocks: [
      { kind: "kicker", text: "Selected work" },
      { kind: "title", text: "Projects" },
      {
        kind: "body",
        text: "The next pages are projects I built, from attendance cameras to coding-agent benchmarks.",
      },
      { kind: "doodle", id: "curlyArrow" },
    ],
  },
  ...projectPages(),
  {
    id: "side",
    label: "Side projects",
    blocks: [
      { kind: "kicker", text: "Also on GitHub" },
      { kind: "title", text: "Side projects" },
      ...sideProjects.map((project) => ({
        kind: "bullet" as const,
        text: `${project.name}. ${project.note}`,
      })),
      {
        kind: "links",
        items: sideProjects.map((project) => ({
          label: project.name,
          href: project.href,
        })),
      },
    ],
  },
  {
    id: "skills",
    label: "Skills",
    blocks: [
      { kind: "kicker", text: "Tools I use" },
      { kind: "title", text: "Skills" },
      ...skillGroups.map((group) => ({
        kind: "body" as const,
        text: `${group.label}: ${group.items.join(", ")}.`,
      })),
      { kind: "doodle", id: "starCluster" },
    ],
  },
  {
    id: "education",
    label: "Education",
    blocks: [
      { kind: "kicker", text: `${education.start} — ${education.end}` },
      { kind: "title", text: education.school },
      { kind: "body", text: education.degree },
      { kind: "body", text: `GPA ${education.gpa}` },
      ...achievements.map((item) => ({
        kind: "bullet" as const,
        text: `${item.value} — ${item.label}`,
      })),
      {
        kind: "links",
        items: [
          { label: "GitHub", href: person.github },
          { label: "LinkedIn", href: person.linkedin },
          { label: "LeetCode", href: person.leetcode },
        ],
      },
      { kind: "doodle", id: "graduationCap" },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    blocks: [
      { kind: "kicker", text: "Last page" },
      { kind: "title", text: "Write to me" },
      {
        kind: "body",
        text: `Tear this page out and send a letter. It goes to ${person.email}.`,
      },
      {
        kind: "links",
        items: [{ label: person.email, href: `mailto:${person.email}` }],
      },
      { kind: "doodle", id: "paperPlane" },
    ],
  },
];

export const doodleTransitions = [
  "laptop",
  "faceScan",
  "rocket",
  "coffeeCup",
  "lightBulb",
  "graduationCap",
  "paperPlane",
  "envelope",
  "heart",
  "starCluster",
  "curlyArrow",
  "underlineSwash",
  "marginFlourish",
  "hoodieFigure",
  "bookStack",
  "brainCircuit",
] as const;
