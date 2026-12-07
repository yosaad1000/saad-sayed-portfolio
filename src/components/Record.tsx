import { achievements, education, skillGroups, sideProjects } from "@/data/site";

export function Record() {
  return (
    <section className="record" id="record" data-surface="paper">
      <div className="record-wrap">
        <header className="section-head">
          <p className="kicker">Record</p>
          <h2>{education.school}</h2>
          <p className="edu-line">
            {education.degree}. GPA {education.gpa}. {education.start} — {education.end}.
          </p>
        </header>
        <div className="achieve">
          {achievements.map((item) => {
            const body = (
              <>
                <b>{item.value}</b>
                <span>{item.label}</span>
              </>
            );
            return "href" in item && item.href ? (
              <a key={item.label} href={item.href}>
                {body}
              </a>
            ) : (
              <div key={item.label}>{body}</div>
            );
          })}
        </div>
        <div className="skill-grid">
          {skillGroups.map((group) => (
            <div key={group.label}>
              <h3>{group.label}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="side">
          <p className="kicker">Also on GitHub</p>
          <ul className="side-list">
            {sideProjects.map((project) => (
              <li key={project.name}>
                <a href={project.href}>{project.name}</a>
                <p>{project.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
