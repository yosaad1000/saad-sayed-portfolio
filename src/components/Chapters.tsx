import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import {
  achievements,
  education,
  heroMeta,
  person,
  projects,
  roles,
  sideProjects,
  skillGroups,
  statement,
  type Project,
} from "@/data/site";
import { Leaf } from "@/components/Leaf";
import { EyeMark } from "@/components/marks";

function words(text: string) {
  return text.split(" ").map((word, index) => (
    <span className="word" key={`${word}-${index}`} style={{ "--i": index } as CSSProperties}>
      <span>{word}</span>
    </span>
  ));
}

function Chapter({
  id,
  chapter,
  still,
  len,
  children,
}: {
  id?: string;
  chapter: string;
  still: string;
  len: number;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      data-chapter={chapter}
      className="chapter"
      style={
        {
          "--len": String(len),
          "--still": `url(/still/${still}.webp)`,
        } as CSSProperties
      }
    >
      {children}
    </section>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article className="panel project-card">
      <p className="kicker">
        {String(index + 1).padStart(2, "0")} · {project.kicker} · {project.year}
      </p>
      <h2>
        <span className="split">{words(project.name)}</span>
      </h2>
      <p>{project.summary}</p>
      <p className="tools">{project.stack.join(" · ")}</p>
      <p className="card-links">
        <Link href={`/work/${project.slug}/`}>Case</Link>
        {project.links.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </p>
    </article>
  );
}

export function Chapters() {
  return (
    <div id="chapters">
      <Chapter id="intro" chapter="intro" still="intro" len={1.55}>
        <div className="chapter-sticky">
          <div className="panel title-panel">
            <p className="jp">序</p>
            <p className="kicker">{person.title}</p>
            <h1>
              <span className="split">
                <span className="word" style={{ "--i": 0 } as CSSProperties}>
                  <span>
                    <em>{person.given}</em>
                  </span>
                </span>
                <span className="word" style={{ "--i": 1 } as CSSProperties}>
                  <span>{person.family}</span>
                </span>
              </span>
            </h1>
            <p className="lede">
              {person.role}, {person.company}. {person.location}.
            </p>
            <ul className="meta">
              {heroMeta.map((item) => (
                <li key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </li>
              ))}
            </ul>
            <p className="scroll-hint">Scroll</p>
          </div>
        </div>
        <Leaf id="intro" className="leaf-intro" />
      </Chapter>

      <Chapter id="fall" chapter="fall" still="fall" len={1.75}>
        <div className="chapter-sticky">
          <div className="panel">
            <p className="jp">落</p>
            <h2 className="sr-only">Statement</h2>
            {statement.lines.map((line) => (
              <p className="statement" key={line}>
                <span className="split">{words(line)}</span>
              </p>
            ))}
          </div>
        </div>
      </Chapter>

      <Chapter id="eye" chapter="eye" still="eye" len={2.35}>
        <div className="stack stack-drop">
          <header className="panel">
            <p className="jp">眼</p>
            <h2>
              <span className="split">{words("Study and tools")}</span>
            </h2>
            <p>{statement.detail}</p>
            <p className="kicker">
              {education.school} · {education.degree}
            </p>
            <p>
              {education.start} — {education.end} · GPA {education.gpa}
            </p>
            <button type="button" className="text-btn" data-sharingan>
              <EyeMark className="mini-eye" />
              開眼
              <span className="sr-only">Toggle the Sharingan cursor</span>
            </button>
          </header>
          <div className="skill-grid">
            {skillGroups.map((group) => (
              <section className="panel" key={group.label}>
                <h3>{group.label}</h3>
                <ul className="tags">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
        <Leaf id="eye" className="leaf-eye" />
      </Chapter>

      <Chapter id="clash" chapter="clash" still="clash" len={1.4}>
        <div className="chapter-sticky">
          <div className="panel">
            <p className="jp">受</p>
            <h2 className="sr-only">Record</h2>
            <ul className="impacts">
              {achievements.map((item) => (
                <li key={item.label}>
                  {"href" in item ? (
                    <a href={item.href}>
                      <strong>{item.value}</strong>
                    </a>
                  ) : (
                    <strong>{item.value}</strong>
                  )}
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Chapter>

      <Chapter id="mark" chapter="mark" still="mark" len={1.2}>
        <div className="chapter-sticky mark-copy">
          <div className="panel">
            <p className="jp">苦無</p>
            <h2>
              <span className="split">{words("The kunai is the index.")}</span>
            </h2>
            <p>It stays with the cursor after this scene and flies to a chapter when you choose one.</p>
          </div>
        </div>
      </Chapter>

      <Chapter id="work" chapter="ice" still="ice" len={1.5}>
        <div className="chapter-sticky">
          <div>
            <p className="jp">氷</p>
            <ProjectCard project={projects[0]} index={0} />
          </div>
        </div>
      </Chapter>

      <Chapter id="fire" chapter="fire" still="fire" len={1.55}>
        <div className="chapter-sticky">
          <div>
            <p className="jp">火</p>
            <ProjectCard project={projects[1]} index={1} />
          </div>
        </div>
        <Leaf id="fire" className="leaf-fire" />
      </Chapter>

      <Chapter id="forest" chapter="forest" still="forest" len={1.85}>
        <div className="stack stack-drop">
          <p className="jp">森</p>
          <ProjectCard project={projects[2]} index={2} />
          <ProjectCard project={projects[3]} index={3} />
        </div>
      </Chapter>

      <Chapter id="night" chapter="night" still="night" len={2.15}>
        <div className="stack stack-drop">
          <p className="jp">月</p>
          <ProjectCard project={projects[4]} index={4} />
          <ProjectCard project={projects[5]} index={5} />
          <section className="panel">
            <h2>Also on GitHub</h2>
            <ul className="sides">
              {sideProjects.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.name}</a>
                  <p>{item.note}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Chapter>

      <Chapter id="practice" chapter="finale" still="finale" len={5.4}>
        <div className="stack stack-drop">
          <header className="panel">
            <p className="jp">終</p>
            <h2>
              <span className="split">{words("Practice")}</span>
            </h2>
          </header>
          {roles.map((role) => (
            <article className="panel role" key={role.id}>
              <p className="kicker">
                {role.start} — {role.end} · {role.location}
              </p>
              <h3>{role.title}</h3>
              <p className="org">{role.orgLegal ?? role.org}</p>
              <p>{role.summary}</p>
              {role.chapters?.map((chapter) => (
                <section key={chapter.id} className="subrole">
                  <h4>{chapter.name}</h4>
                  <p className="kicker">{chapter.kicker}</p>
                  <p>{chapter.summary}</p>
                  {chapter.stats.length > 0 && (
                    <ul className="stats">
                      {chapter.stats.map((stat) => (
                        <li key={stat.label}>
                          <strong>{stat.value}</strong>
                          <span>{stat.label}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <ul className="points">
                    {chapter.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <p className="tools">{chapter.tools.join(" · ")}</p>
                </section>
              ))}
              {role.points && (
                <ul className="points">
                  {role.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
          <div className="contact-slot">
            <div id="contact" className="panel contact contact-reveal">
              <p className="jp">門</p>
              <h2>
                <span className="split">{words("Say hello.")}</span>
              </h2>
              <p>
                <a className="mail" href={`mailto:${person.email}`}>
                  {person.email}
                </a>
              </p>
              <p className="card-links">
                <a href={person.github}>GitHub</a>
                <a href={person.linkedin}>LinkedIn</a>
                <a href={person.leetcode}>LeetCode</a>
              </p>
              <p>
                {person.location}. {person.company}, {person.workLocation}.
              </p>
            </div>
          </div>
          <footer className="colophon">
            <p>© 2026 {person.name}</p>
            <p>{person.role}</p>
          </footer>
        </div>
        <Leaf id="practice" className="leaf-practice" />
        <Leaf id="contact" className="leaf-contact" />
      </Chapter>
    </div>
  );
}
