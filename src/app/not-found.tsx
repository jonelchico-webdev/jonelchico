import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found — Jonel Chico" };

export default function NotFound() {
  return (
    <main id="content" className="wrap section">
      <h1 className="display">There’s no page here.</h1>
      <p className="mt-6 max-w-[52ch] text-soft">The link may be old, or the address may have a typo.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-solid">
          Go to the home page
        </Link>
        <Link href="/#projects" className="btn">
          See the projects
        </Link>
      </div>
    </main>
  );
}
