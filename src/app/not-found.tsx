import Link from "next/link";

export default function NotFound() {
  return (
    <main id="content" className="missing">
      <p className="jp">終</p>
      <h1>Not in the index.</h1>
      <p>That page is not part of this site.</p>
      <Link href="/">Back to the start</Link>
    </main>
  );
}
