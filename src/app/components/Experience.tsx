import { type ExperienceEntry, experience } from "../data/experience";
import { CareerChart } from "./CareerChart";
import { BuildClock } from "./demos/BuildClock";
import { VirtualTable } from "./demos/VirtualTable";

const DEMOS = {
  "virtual-table": VirtualTable,
  "build-clock": BuildClock,
};

function FeaturedJob({ job }: { job: ExperienceEntry }) {
  const Demo = job.demo && DEMOS[job.demo];
  return (
    <article id={job.id} className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <header className="self-start lg:sticky lg:top-24">
        <h3 className="heading">{job.company}</h3>
        <p className="mt-1.5">{job.role}</p>
        <p className="mt-3 text-soft tabular-nums">{job.period}</p>
        {job.location && <p className="text-soft">{job.location}</p>}
      </header>
      <div className="min-w-0">
        <ul className="grid max-w-[68ch] gap-3">
          {job.highlights.map((highlight) => (
            <li key={highlight} className="relative pl-5 before:absolute before:top-[0.72em] before:left-0 before:w-2.5 before:border-t-2">
              {highlight}
            </li>
          ))}
        </ul>
        {Demo && (
          <div className="mt-9">
            <Demo />
          </div>
        )}
      </div>
    </article>
  );
}

export const ExperienceSection = () => {
  const featured = experience.filter((job) => !job.compact);
  const earlier = experience.filter((job) => job.compact);

  return (
    <section id="experience" className="wrap section">
      <h2 className="title">Where I’ve done the work</h2>
      <p className="mt-4 text-soft">7+ years of production React and TypeScript, most recent first.</p>

      <div className="mt-10">
        <CareerChart jobs={experience} />
      </div>

      <div className="mt-20 grid gap-20 sm:mt-28 sm:gap-28">
        {featured.map((job) => (
          <FeaturedJob key={job.id} job={job} />
        ))}
      </div>

      <div className="mt-20 grid gap-x-16 gap-y-6 sm:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <h3 className="heading">Earlier roles</h3>
        <div className="grid gap-8 sm:grid-cols-2">
          {earlier.map((job) => (
            <article key={job.id} id={job.id}>
              <h4 className="font-[640]">{job.company}</h4>
              <p className="text-soft tabular-nums">
                {job.role}, {job.period}
              </p>
              {job.highlights.map((highlight) => (
                <p key={highlight} className="mt-2 max-w-[46ch]">
                  {highlight}
                </p>
              ))}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
