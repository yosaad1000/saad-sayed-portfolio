import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <>
      <main id="content" className="missing wrap">
        <p className="eyebrow">404</p>
        <h1>
          Not in the <em>index.</em>
        </h1>
        <p>That page is not part of this site.</p>
        <p>
          <Link className="btn" href="/">
            Back to the start
            <span className="dot" aria-hidden="true" />
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
