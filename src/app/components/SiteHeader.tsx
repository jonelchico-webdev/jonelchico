import Link from "next/link";
import { site } from "../data/site";

const LINKS = [
  { href: "/#about", label: "About", className: "max-sm:hidden" },
  { href: "/#experience", label: "Experience", className: "max-[22.4rem]:hidden" },
  { href: "/#projects", label: "Projects", className: "" },
  { href: "/#contact", label: "Contact", className: "" },
];

const linkClass = "inline-flex min-h-11 items-center underline-offset-[0.3em] hover:underline";

export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-50 bg-ground">
      <nav aria-label="Main navigation" className="wrap flex min-h-16 flex-wrap items-center justify-between gap-x-4">
        <Link href="/#home" className={`${linkClass} font-bold whitespace-nowrap`}>
          {site.name}
        </Link>
        <div className="flex items-center gap-3.5 text-[0.9375rem] sm:gap-8 sm:text-base">
          {LINKS.map(({ href, label, className }) => (
            <Link key={href} href={href} className={`${linkClass} ${className}`}>
              {label}
            </Link>
          ))}
          <a href={site.resume} download className={`${linkClass} min-w-6 justify-center max-sm:hidden`}>
            CV
          </a>
        </div>
      </nav>
    </header>
  );
}
