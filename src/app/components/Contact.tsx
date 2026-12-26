import { site } from "../data/site";
import { CopyEmail } from "./CopyEmail";
import { LocalTime } from "./LocalTime";
import { SessionReport } from "./SessionReport";

export const ContactSection = () => {
  return (
    <section id="contact" className="on-band bg-ground text-ink">
      <div className="wrap section grid gap-x-20 gap-y-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div>
          <h2 className="title max-w-[14em]">Want this kind of care in your product?</h2>
          <p className="mt-5 max-w-[52ch] text-soft">
            I’m open to remote roles with US and Australian teams, and to good conversations about interesting
            projects. I’m in the Philippines (UTC+8). <LocalTime />
          </p>
          <p className="mt-10">
            <a
              href={`mailto:${site.email}`}
              className="link wrap-anywhere text-[clamp(1.2rem,5.4vw,2.25rem)] font-[640] tracking-[-0.02em] [font-stretch:104%]"
            >
              {site.email}
            </a>
          </p>
          <div className="mt-5">
            <CopyEmail />
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-7">
            {[
              { href: site.linkedin, label: "LinkedIn" },
              { href: site.github, label: "GitHub" },
            ].map(({ href, label }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center">
                  {label}
                </a>
              </li>
            ))}
            <li>
              <a href={site.resume} download className="link inline-flex min-h-11 items-center">
                Download CV
              </a>
            </li>
          </ul>
        </div>
        <SessionReport />
      </div>
    </section>
  );
};
