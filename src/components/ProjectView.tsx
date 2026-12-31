import Link from "next/link";
import { ViewTransition } from "react";
import type { Project } from "@/data/site";
import { ProjectVisual } from "@/components/ProjectVisual";
import { SiteFooter } from "@/components/SiteFooter";

export function ProjectView({
  project,
  index,
  total,
  next,
}: {
  project: Project;
  index: number;
  total: number;
  next: Project;
}) {
  return (
    <>
      <main id="content" className="case wrap">
        <p className="eyebrow">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </p>
        <p className="eyebrow">{project.kicker}</p>
        <h1>
          {project.name}
          <em> {project.year}</em>
        </h1>
        <p className="lede">{project.summary}</p>
        <ViewTransition name={`project-${project.slug}`}>
          <div className="case-visual">
            <ProjectVisual project={project} />
          </div>
        </ViewTransition>
        <dl className="case-facts">
          <div>
            <dt>Year</dt>
            <dd>{project.year}</dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>{project.stack.join(", ")}</dd>
          </div>
          {project.links.map((link) => (
            <div key={link.href}>
              <dt>{link.label}</dt>
              <dd>
                <a href={link.href}>{link.href.replace(/^https?:\/\//, "")}</a>
              </dd>
            </div>
          ))}
        </dl>
        <ol className="points">
          {project.highlights.map((highlight, item) => (
            <li key={highlight}>
              <span className="eyebrow">{String(item + 1).padStart(2, "0")}</span>
              <span>{highlight}</span>
            </li>
          ))}
        </ol>
        <p className="case-nav">
          <Link href="/#work">All projects</Link>
          <Link href={`/work/${next.slug}/`}>
            Next <strong>{next.name}</strong>
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
