import { FilmPanel } from "@/components/FilmPanel";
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
} from "@/data/site";

function Ink({ src }: { src: string }) {
  return (
    <figure className="panel art">
      <img src={src} alt="" />
    </figure>
  );
}

export function HomeReel() {
  return (
    <>
      <section className="spread" id="intro">
        <div className="lead">
          <div className="panel title-card">
            <p className="kicker">
              <span className="sharingan" aria-hidden="true" />
              {person.title}
            </p>
            <h1>
              {person.given}
              <br />
              {person.family}
            </h1>
            <p className="lede">
              {person.role}, {person.company}. {person.location}.
            </p>
          </div>
          <ul className="stats">
            {heroMeta.map((item) => (
              <li className="panel" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </li>
            ))}
          </ul>
        </div>
        <FilmPanel id="desk" label="Desk" poster="/poster/desk.webp" eager />
        <div className="rest">
          <Ink src="/manga/desk.webp" />
          <Ink src="/manga/portal.webp" />
        </div>
      </section>

      <section className="page" id="about">
        <p className="page-no">02</p>
        <div className="about">
          <div className="bubbles">
            {statement.lines.map((line) => (
              <p className="panel bubble" key={line}>
                {line}
              </p>
            ))}
          </div>
          <div className="panel prose">
            <h2>About</h2>
            <p>{statement.detail}</p>
            <p>
              {education.school} · {education.degree}
            </p>
            <p>
              {education.start} — {education.end} · GPA {education.gpa}
            </p>
          </div>
          <Ink src="/manga/desk2.webp" />
          <Ink src="/manga/ice2.webp" />
        </div>
      </section>

      <section className="spread" id="skills">
        <div className="lead">
          <div className="panel">
            <p className="kicker">Study</p>
            <h2>Tools and record</h2>
            <p>Languages, systems, and the record beside them.</p>
          </div>
        </div>
        <FilmPanel id="eye" label="Eye" poster="/poster/eye.webp" />
        <div className="rest">
          <Ink src="/manga/eye.webp" />
          {skillGroups.map((group) => (
            <section className="panel tone" key={group.label}>
              <h2>{group.label}</h2>
              <ul className="tags">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
          <ul className="achieve">
            {achievements.map((item, index) => (
              <li className={index === 0 ? "panel impact" : "panel"} key={item.label}>
                {"href" in item && item.href ? (
                  <a href={item.href}>
                    <strong className="sfx">{item.value}</strong>
                    <span>{item.label}</span>
                  </a>
                ) : (
                  <>
                    <strong className="sfx">{item.value}</strong>
                    <span>{item.label}</span>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="strip" aria-hidden="true">
        <Ink src="/manga/clash2.webp" />
        <Ink src="/manga/bow2.webp" />
      </div>

      <section className="spread" id="work">
        <div className="lead">
          <div className="panel speed impact sfx-card">
            <p className="sfx">CLANG</p>
          </div>
        </div>
        <FilmPanel id="clash" label="Kunai" poster="/poster/clash.webp" />
        <div className="rest">
          <Ink src="/manga/clash.webp" />
          <div className="projects">
            {projects.map((project, index) => (
              <article className="panel" key={project.slug}>
                <p className="kicker">
                  {String(index + 1).padStart(2, "0")} · {project.kicker} · {project.year}
                </p>
                <h2>{project.name}</h2>
                <p className="bubble">{project.summary}</p>
                <p className="tools">{project.stack.join(" · ")}</p>
                <p className="links">
                  <a href={`/work/${project.slug}/`}>Case</a>
                  {project.links.map((link) => (
                    <a key={link.href} href={link.href}>
                      {link.label}
                    </a>
                  ))}
                </p>
              </article>
            ))}
          </div>
          <section className="panel">
            <h2>Also on GitHub</h2>
            <ul className="sides">
              {sideProjects.map((project) => (
                <li key={project.href}>
                  <a href={project.href}>{project.name}</a>
                  <p>{project.note}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>

      <section className="spread" id="practice">
        <div className="lead">
          <Ink src="/manga/ice.webp" />
        </div>
        <FilmPanel id="ice" label="Ice" poster="/poster/ice.webp" />
        <div className="rest">
          {roles.map((role) => (
            <article className="panel" key={role.id}>
              <p className="kicker">
                {role.start} — {role.end} · {role.location}
              </p>
              <h2>{role.title}</h2>
              <p className="org">{role.orgLegal ?? role.org}</p>
              <p>{role.summary}</p>
              {role.chapters?.map((chapter) => (
                <section className="subrole" key={chapter.id}>
                  <h3>{chapter.name}</h3>
                  <p className="kicker">{chapter.kicker}</p>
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
                  <ul className="points">
                    {chapter.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <p className="tools">{chapter.tools.join(" · ")}</p>
                </section>
              ))}
              {role.points ? (
                <ul className="points">
                  {role.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section className="spread" id="ending">
        <div className="lead">
          <div className="panel">
            <p className="kicker">Susanoo</p>
            <h2>Complete.</h2>
          </div>
        </div>
        <FilmPanel id="bow" label="Susanoo" poster="/poster/bow.webp" />
        <div className="rest">
          <Ink src="/manga/armor.webp" />
          <Ink src="/manga/bow.webp" />
        </div>
      </section>

      <section className="page" id="contact">
        <p className="page-no">End</p>
        <div className="contact">
          <Ink src="/manga/eye.webp" />
          <div className="panel contact-card">
            <p className="kicker">Contact</p>
            <h2>Say hello.</h2>
            <p>
              <a className="mail" href={`mailto:${person.email}`}>
                {person.email}
              </a>
            </p>
            <p className="links">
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
      </section>
    </>
  );
}
