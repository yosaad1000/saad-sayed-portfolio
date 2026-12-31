import { techStrip } from "@/data/site";

export function TechMarquee() {
  const items = [...techStrip, ...techStrip];
  return (
    <div className="marquee" aria-label="Tools">
      <ul className="marquee-track">
        {items.map((item, index) => (
          <li key={`${item}-${index}`} aria-hidden={index >= techStrip.length}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
