import { site } from "../data/site";

export function SiteFooter() {
  return (
    <footer className="on-band mt-auto bg-ground text-[0.9375rem] text-soft">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 py-6">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <a href={site.source} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center">
          Source code for this site
        </a>
      </div>
    </footer>
  );
}
