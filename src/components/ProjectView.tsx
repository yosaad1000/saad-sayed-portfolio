import type { Project } from "@/data/site";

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
    <article className="case">
      <header className="panel">
        <a className="back" href="/#work">
          Index
        </a>
        <p className="kicker">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} · {project.kicker}
        </p>
        <h1>{project.name}</h1>
        <p className="bubble">{project.summary}</p>
      </header>
      <dl className="panel case-facts">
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
      <ol className="panel points">
        {project.highlights.map((highlight, item) => (
          <li key={highlight}>
            <span className="num">{String(item + 1).padStart(2, "0")}</span>
            <span>{highlight}</span>
          </li>
        ))}
      </ol>
      <p className="next-case">
        <a href={`/work/${next.slug}/`}>
          Next <strong>{next.name}</strong>
        </a>
      </p>
    </article>
  );
}
