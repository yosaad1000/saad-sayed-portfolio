import Link from "next/link";

export default function NotFound() {
  return (
    <main id="content" className="missing">
      <div>
        <h1>This page is not in the book.</h1>
        <p>
          <Link href="/">Return to the cover</Link>
        </p>
      </div>
    </main>
  );
}
