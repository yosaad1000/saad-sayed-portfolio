import { navigation, person } from "@/data/site";

export function SiteHeader() {
  return (
    <header className="top">
      <a className="brand" href="/#intro">
        <svg className="kunai" viewBox="0 0 64 28" aria-hidden="true">
          <path d="M4 14h28l8-7 16 7-16 7-8-7H4z" fill="currentColor" />
          <circle cx="18" cy="14" r="3" fill="#070707" />
          <path d="M8 20c-2 3-4 5-7 7" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        {person.name}
      </a>
      <nav className="index" aria-label="Page">
        {navigation.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
