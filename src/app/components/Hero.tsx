import { site } from "../data/site";
import { LoadTrace } from "./LoadTrace";

export const HeroSection = () => {
  return (
    <section
      id="home"
      className="wrap flex min-h-[min(calc(100svh-4rem),60rem)] flex-col justify-between gap-10 pt-8 pb-6"
    >
      <div>
        <h1 className="display max-w-[15em]">I build fast, reliable frontends for B2B SaaS.</h1>

        <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:gap-16 xl:grid-cols-[minmax(0,1fr)_auto]">
          <div className="max-w-[62ch]">
            <p className="font-[640]">Senior Software Engineer · React, TypeScript &amp; Full&#8209;Stack</p>
            <p className="mt-2 text-soft">
              I’m Jonel Chico. For 7+ years I’ve owned production React and TypeScript apps for US and
              Australian teams, from high-traffic enterprise platforms to performance-sensitive SaaS. I care
              about the parts users never see: observability, testing, and code that’s still easy to change
              two years later.
            </p>
          </div>

          <div className="lg:justify-self-end">
            <div className="flex flex-wrap gap-3">
              <a href="#projects" className="btn btn-solid">
                Explore my work
              </a>
              <a href="#contact" className="btn">
                Get in touch
              </a>
              <a href={site.resume} download className="btn">
                Download CV
              </a>
            </div>
            <p className="mt-4 flex items-center gap-2.5 text-[0.9375rem]">
              <span aria-hidden="true" className="relative flex size-2 shrink-0 forced-color-adjust-none">
                <span className="status-pulse absolute inset-0 rounded-full bg-ink opacity-40" />
                <span className="relative size-2 rounded-full bg-ink" />
              </span>
              Open to remote roles with US and Australian teams
            </p>
          </div>
        </div>
      </div>

      <LoadTrace />
    </section>
  );
};
