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
  techStrip,
} from "@/data/site";
import Link from "next/link";
import { Counter } from "@/components/Counter";
import { Portrait } from "@/components/Portrait";
import { ProjectVisual } from "@/components/ProjectVisual";
import { SiteFooter } from "@/components/SiteFooter";

export function HomePage() {
  const gallery = projects.slice(0, 4);

  return (
    <>
      <main id="content">
        <section className="hero wrap" id="home">
          <div className="hero-meta">
            <p className="eyebrow">{hero.eyebrow}</p>
            <p className="eyebrow">{hero.place}</p>
          </div>
          <h1 className="hero-title">
            <span className="hero-line">
              {hero.greeting}
              <Portrait />
            </span>
            <span className="hero-line hero-name">
              <em>{person.given}</em> <span className="hero-family">{person.family}</span>
            </span>
          </h1>
          <div className="hero-foot">
            <div className="hero-actions">
              <a className="btn" href="#projects">
                Explore My Work
                <span className="dot" aria-hidden="true" />
              </a>
              <a className="text-link" href={`mailto:${person.email}`}>
                Email Me
                <span className="dot dark" aria-hidden="true" />
              </a>
            </div>
            <div className="hero-copy">
              <h2>{hero.roleLine}</h2>
              <p>{hero.blurb}</p>
            </div>
          </div>
          <div className="hero-gallery" aria-hidden="true">
            {gallery.map((project, index) => (
              <Link
                key={project.slug}
                href={`/work/${project.slug}/`}
                className={`hero-shot shot-${index + 1}`}
              >
                <ProjectVisual project={project} compact />
                <span>
                  <b>{String(index + 1).padStart(2, "0")}</b>
                  {project.name}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="stats wrap" aria-label="Record">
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
        </section>

        <section className="trust wrap">
          <div className="trust-head" data-reveal>
            <p className="eyebrow">Tools I work with</p>
            <p>
              Languages, models, and infrastructure from the work at Qbits Labs
              and the public repositories.
            </p>
          </div>
          <ul className="tech-strip">
            {techStrip.map((item) => (
              <li data-reveal key={item}>
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="about" id="about">
          <div className="wrap about-grid">
            <p className="eyebrow" data-reveal>
              About introduction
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
                More about me
                <span className="dot dark" aria-hidden="true" />
              </a>
            </div>
            <div className="about-portrait" data-reveal>
              <Portrait size="footer" />
            </div>
          </div>
        </section>

        <section className="projects wrap" id="projects">
          <div className="section-head">
            <p className="eyebrow" data-reveal>
              Featured projects
            </p>
            <div>
              <h2 data-reveal>
                Selected work,
                <br />
                <em>made with intent.</em>
              </h2>
              <p data-reveal>
                Public repositories and internal systems. Omnivibe is still in
                development, with no public users yet.
              </p>
            </div>
          </div>
          <div className="project-grid">
            {projects.map((project, index) => (
              <article className="project-card" data-reveal key={project.slug}>
                <Link href={`/work/${project.slug}/`}>
                  <div className="project-top">
                    <span className="chip">{project.kicker}</span>
                    <span className="chip num">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <ProjectVisual project={project} />
                  <h3>{project.name}</h3>
                  <p>{project.summary}</p>
                  <span className="view">
                    View Project
                    <span className="dot" aria-hidden="true" />
                  </span>
                </Link>
              </article>
            ))}
          </div>
          <p className="center-cta">
            <a className="btn" href={person.github}>
              Explore All Projects
              <span className="dot" aria-hidden="true" />
            </a>
          </p>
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

        <section className="services wrap" id="services">
          <div className="section-head">
            <p className="eyebrow" data-reveal>
              Services
            </p>
            <div>
              <h2 data-reveal>
                Practice across
                <br />
                <em>models and systems.</em>
              </h2>
              <p data-reveal>
                The work sits in LLM systems, documents, vision, evaluation, and
                the apps around them.
              </p>
            </div>
          </div>
          <ol className="service-list">
            {services.map((service, index) => (
              <li data-reveal key={service.name}>
                <div className="service-title">
                  <h3>{service.name}</h3>
                  <span className="service-orb" aria-hidden="true" />
                  <span className="eyebrow">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="service-meta">
                  <p>{service.summary}</p>
                  <ul>
                    {service.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="experience" id="experience">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow" data-reveal>
                Experience
              </p>
              <h2 data-reveal>
                Experience built
                <br />
                <em>through systems.</em>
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

        <section className="practice wrap">
          <div className="section-head">
            <p className="eyebrow" data-reveal>
              Practice
            </p>
            <h2 data-reveal>
              The work is never
              <br />
              <em>just a demo.</em>
            </h2>
          </div>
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
