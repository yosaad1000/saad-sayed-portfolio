import Link from "next/link";
import { navigation, person } from "@/data/site";
import { Portrait } from "@/components/Portrait";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-card wrap">
        <div className="footer-brand">
          <Link className="brand invert" href="/#home">
            <svg className="mark" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 2.4v19.2M3.6 7.2l16.8 9.6M20.4 7.2 3.6 16.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            saad sayed
          </Link>
          <p>{person.description}</p>
          <p className="eyebrow accent">
            LLM systems. Document AI.
            <br />
            Agents and evaluation.
          </p>
        </div>
        <div>
          <p className="eyebrow">Navigation</p>
          <nav>
            {navigation.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div>
          <p className="eyebrow">Contact</p>
          <a className="footer-mail" href={`mailto:${person.email}`}>
            {person.email}
          </a>
          <p>
            {person.location}
            <br />
            {person.company}, {person.workLocation}
          </p>
          <p className="socials">
            <a href={person.github}>Gh</a>
            <a href={person.linkedin}>In</a>
            <a href={person.leetcode}>Lc</a>
          </p>
        </div>
        <Portrait size="footer" />
      </div>
      <div className="footer-legal wrap">
        <p>© 2026 {person.name}. All rights reserved.</p>
        <p>
          <a href={person.github}>GitHub</a>
          <a href={person.linkedin}>LinkedIn</a>
        </p>
      </div>
      <p className="wordmark" aria-hidden="true">
        SAAD <span>/</span> SAYED
      </p>
    </footer>
  );
}
