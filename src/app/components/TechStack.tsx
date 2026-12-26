import { stack } from "../data/stack";

export const TechStackSection = () => {
  return (
    <section id="tech" className="wrap section pt-0">
      <h2 className="title">Technologies across my work</h2>
      <dl className="mt-10 grid gap-x-16 gap-y-8 sm:mt-12 md:grid-cols-2">
        {stack.map(({ title, technologies }) => (
          <div key={title}>
            <dt className="heading">{title}</dt>
            <dd className="mt-2 max-w-[52ch] text-soft">{technologies.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
