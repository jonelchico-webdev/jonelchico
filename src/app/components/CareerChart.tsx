import type { ExperienceEntry } from "../data/experience";
import { careerAxis } from "../lib/career";

/** Every job on one time axis. Each row links to its details below. */
export function CareerChart({ jobs }: { jobs: ExperienceEntry[] }) {
  const axis = careerAxis(jobs, new Date());
  /** Spreads the ramp over however many jobs there are, from the newest (7) to the first (1). */
  const color = (index: number) => `var(--t${Math.round(7 - (index / Math.max(1, jobs.length - 1)) * 6)})`;

  return (
    <div className="md:[--label:13.5rem]">
      <ol>
        {jobs.map((job, index) => {
          const { left, width } = axis.place(job);
          return (
            <li key={job.id}>
              <a
                href={`#${job.id}`}
                className="group grid gap-x-4 py-1.5 max-md:grid-cols-[1fr_auto] md:h-11 md:grid-cols-[calc(var(--label)-1rem)_minmax(0,1fr)] md:items-center md:py-0"
              >
                <span className="narrow underline-offset-[0.3em] group-hover:underline">{job.company}</span>
                <span className="narrow text-soft tabular-nums md:hidden">{job.period}</span>
                <span className="span-track h-7 max-md:col-span-2 max-md:mt-1 md:h-9">
                  <span
                    className="span-bar"
                    style={{ left: `${left}%`, width: `${width}%`, background: color(index) }}
                  />
                  <span
                    className="narrow absolute inset-y-0 flex items-center px-3 text-[0.9375rem] leading-tight tabular-nums max-md:hidden"
                    // On whichever side of the bar has more room.
                    style={left > 100 - left - width ? { right: `${100 - left}%` } : { left: `${left + width}%` }}
                  >
                    {job.period}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
      <div aria-hidden="true" className="relative mt-1.5 h-6 text-[0.9375rem] text-soft tabular-nums md:ml-[var(--label)]">
        {axis.years.map(({ year, at }, index) => (
          <span
            key={year}
            className={`absolute border-l border-line pl-1.5 leading-6 ${index % 2 ? "max-sm:hidden" : ""}`}
            style={{ left: `${at}%` }}
          >
            {year}
          </span>
        ))}
      </div>
    </div>
  );
}
