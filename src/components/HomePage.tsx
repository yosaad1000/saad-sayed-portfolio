import {
  achievements,
  education,
  hero,
  person,
  practices,
  projects,
  roles,
  services,
  sideProjects,
  skillGroups,
  statement,
  stats,
} from "@/data/site";
import Link from "next/link";
import { ViewTransition } from "react";
import { Counter } from "@/components/Counter";
import { DotField } from "@/components/DotField";
import { LocalClock } from "@/components/LocalClock";
import { Portrait } from "@/components/Portrait";
import { ProjectVisual } from "@/components/ProjectVisual";
import { SiteFooter } from "@/components/SiteFooter";
import { TechMarquee } from "@/components/TechMarquee";

export function HomePage() {
  return (
    <>
      <main id="content">
        <section className="hero wrap" id="home">
          <DotField />
          <div className="hero-meta">
            <p className="eyebrow">{hero.eyebrow}</p>
            <LocalClock />
          </div>
          <div className="hero-stage">
            <div className="hero-copy-block">
              <p className="hero-kicker">{hero.greeting}</p>
              <h1>
                <em>{person.given}</em> {person.family}
              </h1>
              <p className="hero-role">{hero.roleLine}</p>
              <p className="hero-blurb">{hero.blurb}</p>
              <div className="hero-actions">
                <a className="btn" href="#work">
                  See the work
                  <span className="dot" aria-hidden="true" />
                </a>
                <a className="text-link" href={`mailto:${person.email}`}>
                  {person.email}
                  <span className="dot dark" aria-hidden="true" />
                </a>
              </div>
            </div>
            <Portrait />
          </div>
        </section>

        <TechMarquee />

        <section className="projects wrap" id="work">
          <div className="section-head">
            <p className="eyebrow" data-reveal>
              Work
            </p>
            <div>
              <h2 data-reveal>
                Selected systems,
                <br />
                <em>built to run.</em>
              </h2>
              <p data-reveal>
                Public repositories and internal systems. Omnivibe is still in
                development, with no public users yet.
              </p>
            </div>
          </div>
          <div className="bento">
            {projects.map((project, index) => (
              <article
                className={`project-card span-${index === 0 || index === 5 ? "wide" : "std"}`}
                data-reveal
                key={project.slug}
              >
                <Link href={`/work/${project.slug}/`}>
                  <div className="project-top">
                    <span className="chip">{project.kicker}</span>
                    <span className="chip num">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <ViewTransition name={`project-${project.slug}`}>
                    <ProjectVisual project={project} />
                  </ViewTransition>
                  <h3>{project.name}</h3>
                  <p>{project.summary}</p>
                  <div className="project-reveal">
                    <p className="metric">{project.metric}</p>
                    <ul>
                      {project.stack.slice(0, 4).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <span className="view">
                    Open case study
                    <span className="dot" aria-hidden="true" />
                  </span>
                </Link>
              </article>
            ))}
          </div>
          <div className="sides" data-reveal>
            <p className="eyebrow">Also on GitHub</p>
            <ul>
              {sideProjects.map((project) => (
                <li key={project.href}>
                  <a href={project.href}>{project.name}</a>
                  <p>{project.note}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="about" id="about">
          <div className="wrap about-grid">
            <p className="eyebrow" data-reveal>
              About
            </p>
            <div className="about-copy">
              <h2 data-reveal>
                Systems that make <em>models useful.</em>
              </h2>
              <p className="lede" data-reveal>
                {statement.lines.join(" ")}
              </p>
              <p data-reveal>{statement.detail}</p>
              <p data-reveal>
                {education.degree} from {education.school}, {education.start} —{" "}
                {education.end}. GPA {education.gpa}.
              </p>
              <a className="text-link" href="#experience" data-reveal>
                Experience
                <span className="dot dark" aria-hidden="true" />
              </a>
            </div>
            <div className="about-portrait" data-reveal>
              <Portrait size="about" />
            </div>
          </div>
        </section>

        <section className="experience" id="experience">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow" data-reveal>
                Experience
              </p>
              <h2 data-reveal>
                Roles, then
                <br />
                <em>the systems inside them.</em>
              </h2>
            </div>
            <ol className="roles">
              {roles.map((role) => (
                <li data-reveal key={role.id}>
                  <p className="eyebrow">
                    {role.start} — {role.end}
                  </p>
                  <div>
                    <h3>{role.title}</h3>
                    <p className="muted">{role.orgLegal ?? role.org}</p>
                    {role.chapters?.map((chapter) => (
                      <div className="chapter" key={chapter.id}>
                        <h4>{chapter.name}</h4>
                        <p className="muted">{chapter.kicker}</p>
                        <p>{chapter.summary}</p>
                        {chapter.stats.length > 0 ? (
                          <ul className="mini-stats">
                            {chapter.stats.map((stat) => (
                              <li key={stat.label}>
                                <strong>{stat.value}</strong>
                                <span>{stat.label}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    ))}
                  </div>
                  <p>{role.summary}</p>
                </li>
              ))}
              <li data-reveal>
                <p className="eyebrow">
                  {education.start} — {education.end}
                </p>
                <div>
                  <h3>{education.degree}</h3>
                  <p className="muted">{education.school}</p>
                </div>
                <p>GPA {education.gpa}.</p>
              </li>
            </ol>
          </div>
        </section>

        <section className="practice wrap" id="practice">
          <div className="section-head">
            <p className="eyebrow" data-reveal>
              Practice
            </p>
            <h2 data-reveal>
              Where the work
              <br />
              <em>actually sits.</em>
            </h2>
          </div>
          <ul className="practice-list">
            {services.map((service) => (
              <li data-reveal key={service.name}>
                <h3>{service.name}</h3>
                <p>{service.summary}</p>
                <ul>
                  {service.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <div className="practice-grid">
            {practices.map((item, index) => (
              <article data-reveal key={item.name}>
                <p className="eyebrow">{String(index + 1).padStart(2, "0")}</p>
                <h3>{item.name}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="record wrap">
          <div className="section-head">
            <p className="eyebrow" data-reveal>
              Record
            </p>
            <h2 data-reveal>
              Notes from
              <br />
              <em>study and contests.</em>
            </h2>
          </div>
          <div className="stats" aria-label="Record">
            {stats.map((stat) => (
              <div className="stat" data-reveal key={stat.label}>
                <Counter
                  value={stat.value}
                  suffix={stat.suffix}
                  decimals={stat.decimals}
                />
                <p>{stat.label}</p>
              </div>
            ))}
          </div>
          <ul className="achieve">
            {achievements.map((item) => (
              <li data-reveal key={item.label}>
                {"href" in item && item.href ? (
                  <a href={item.href}>
                    <strong>{item.value}</strong>
                    <span>{item.label}</span>
                  </a>
                ) : (
                  <>
                    <strong>{item.value}</strong>
                    <span>{item.label}</span>
                  </>
                )}
              </li>
            ))}
          </ul>
          <div className="skills">
            {skillGroups.map((group) => (
              <section data-reveal key={group.label}>
                <h3>{group.label}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <section className="contact wrap" id="contact">
          <div className="contact-grid">
            <div>
              <h2 data-reveal>
                Let’s build something
                <br />
                <em>useful together.</em>
              </h2>
              <p className="avail" data-reveal>
                <span className="dot" aria-hidden="true" />
                {person.role} at {person.company}
              </p>
            </div>
            <div className="contact-side" data-reveal>
              <p>
                Write about LLM systems, document AI, or a repository that needs
                a closer look.
              </p>
              <a className="text-link" href={`mailto:${person.email}`}>
                {person.email}
                <span className="dot dark" aria-hidden="true" />
              </a>
              <a className="text-link" href={person.github}>
                GitHub
                <span className="dot dark" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
