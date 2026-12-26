import { type ProjectCaseStudy, projectCaseStudies } from "../projects/project-data";
import { Picture } from "./Picture";
import { ProjectLinks } from "./ProjectLinks";
import { SealedNote } from "./demos/SealedNote";

const DEMOS = {
  "sealed-note": SealedNote,
};

/** The picture takes the full width, with the title and the summary side by side under it. */
function WideProject({ project }: { project: ProjectCaseStudy }) {
  const { src, alt, phoneCrop } = project.image;
  return (
    <div className="grid gap-8 sm:gap-10">
      <div className="gap-x-14 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:grid-rows-[auto_1fr]">
        <Title project={project} />
        <Summary project={project} className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0" />
        <Links project={project} />
      </div>
      <Picture
        src={src}
        alt={alt}
        sizes={`(min-width: 1392px) 1296px, (min-width: 640px) 92vw, ${phoneCrop ? 130 : 92}vw`}
        style={{ objectPosition: phoneCrop }}
        className={`shot order-first ${phoneCrop ? "aspect-[7/8] object-cover sm:aspect-auto" : ""}`}
      />
    </div>
  );
}

/** The picture sits beside the text, or above it on small screens. */
function SideBySideProject({ project, pictureLeft }: { project: ProjectCaseStudy; pictureLeft: boolean }) {
  return (
    <div
      className={`grid items-center gap-x-14 gap-y-8 ${
        pictureLeft
          ? "lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
          : "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]"
      }`}
    >
      <div>
        <Title project={project} />
        <Summary project={project} />
        <Links project={project} />
      </div>
      <Picture
        src={project.image.src}
        alt={project.image.alt}
        sizes="(min-width: 1024px) 54vw, 92vw"
        className={`shot ${pictureLeft ? "order-first" : "max-lg:order-first"}`}
      />
    </div>
  );
}

const Title = ({ project }: { project: ProjectCaseStudy }) => (
  <div>
    <h3 className="heading">{project.title}</h3>
    <p className="mt-1">{project.kind}</p>
  </div>
);

const Summary = ({ project, className = "" }: { project: ProjectCaseStudy; className?: string }) => (
  <div className={`mt-4 max-w-[60ch] ${className}`}>
    <p className="text-soft">{project.summary}</p>
    <p className="mt-4 text-[0.9375rem]">{project.technologies.join(", ")}</p>
  </div>
);

const Links = ({ project }: { project: ProjectCaseStudy }) => (
  <div className="mt-6">
    <ProjectLinks project={project} withCaseStudy />
  </div>
);

export const ProjectsSection = () => {
  const sideBySide = projectCaseStudies.filter((project) => !project.wide);

  return (
    <section id="projects" className="wrap section">
      <h2 className="title">Projects I’m proud of</h2>
      {projectCaseStudies.map((project, index) => {
        const Demo = project.homeDemo && DEMOS[project.homeDemo];
        return (
          <article key={project.slug} className={index === 0 ? "mt-12 sm:mt-16" : "mt-24 sm:mt-36"}>
            {project.wide ? (
              <WideProject project={project} />
            ) : (
              // The picture changes sides from one to the next.
              <SideBySideProject project={project} pictureLeft={sideBySide.indexOf(project) % 2 === 1} />
            )}
            {Demo && (
              <div className="mt-10 sm:mt-14">
                <Demo />
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
};
