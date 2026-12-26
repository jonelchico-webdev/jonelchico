import Link from "next/link";
import type { ProjectCaseStudy } from "../projects/project-data";

type Props = { project: ProjectCaseStudy; withCaseStudy?: boolean };

export function ProjectLinks({ project, withCaseStudy = false }: Props) {
  return (
    <div className="flex flex-wrap gap-3">
      {withCaseStudy && (
        <Link href={`/projects/${project.slug}`} className="btn btn-solid">
          Case study<span className="sr-only">: {project.title}</span>
        </Link>
      )}
      <a
        href={project.liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`btn ${withCaseStudy ? "" : "btn-solid"}`}
      >
        Visit site<span className="sr-only">: {project.title}</span>
      </a>
      {project.repoUrl && (
        <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn">
          Source code<span className="sr-only">: {project.title}</span>
        </a>
      )}
    </div>
  );
}
