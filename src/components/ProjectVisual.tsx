import type { Project } from "@/data/site";

export function ProjectVisual({
  project,
  compact = false,
}: {
  project: Project;
  compact?: boolean;
}) {
  return (
    <div
      className={`visual visual-${project.slug}${compact ? " visual-compact" : ""}`}
      aria-hidden="true"
    >
      {project.slug === "omnivibe" ? <Omnivibe /> : null}
      {project.slug === "codefactory" ? <CodeFactory /> : null}
      {project.slug === "acadion" ? <Acadion /> : null}
      {project.slug === "intelligent-lms" ? <Lms /> : null}
      {project.slug === "codeflow" ? <Codeflow /> : null}
      {project.slug === "companion-care" ? <Companion /> : null}
    </div>
  );
}

function Omnivibe() {
  return (
    <div className="mock mock-omni">
      <div className="mock-bar">
        <span />
        <span />
        <span />
        <em>omnivibe.in</em>
      </div>
      <div className="mock-omni-body">
        <p>prompt → animated site</p>
        <div className="mock-omni-stage">
          <i />
          <i />
          <i />
        </div>
        <div className="mock-omni-lines">
          <b />
          <b />
          <b />
        </div>
      </div>
    </div>
  );
}

function CodeFactory() {
  return (
    <div className="mock mock-factory">
      {["pin", "index", "plan", "build", "pack", "gate"].map((step, i) => (
        <div key={step} className="mock-step">
          <b>{String(i).padStart(2, "0")}</b>
          <span>{step}</span>
        </div>
      ))}
    </div>
  );
}

function Acadion() {
  return (
    <div className="mock mock-acadion">
      <div className="faces">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={i === 4 ? "hit" : ""} />
        ))}
      </div>
      <p>group photo → attendance</p>
    </div>
  );
}

function Lms() {
  return (
    <div className="mock mock-lms">
      <div className="chat">
        <span className="bubble-a">Cite the lecture notes.</span>
        <span className="bubble-b">Section 3 covers retrieval.</span>
        <span className="bubble-a">Summarize the PDF.</span>
      </div>
    </div>
  );
}

function Codeflow() {
  return (
    <div className="mock mock-flow">
      <svg viewBox="0 0 320 180" role="presentation">
        <circle cx="70" cy="90" r="18" />
        <circle cx="160" cy="48" r="16" />
        <circle cx="160" cy="132" r="16" />
        <circle cx="250" cy="90" r="18" />
        <path d="M88 90h54M176 56l58 26M176 124l58-26" />
      </svg>
    </div>
  );
}

function Companion() {
  return (
    <div className="mock mock-care">
      <div className="heat">
        {Array.from({ length: 48 }, (_, i) => (
          <span key={i} style={{ opacity: 0.18 + ((i * 17) % 10) / 12 }} />
        ))}
      </div>
      <p>36 classes · DINOv2</p>
    </div>
  );
}
