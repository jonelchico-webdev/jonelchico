import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Picture } from "../../components/Picture";
import { ProjectLinks } from "../../components/ProjectLinks";
import { FrameScrubber } from "../../components/demos/FrameScrubber";
import { RequestPath } from "../../components/demos/RequestPath";
import { site } from "../../data/site";
import { type ProjectCaseStudy, type ProjectImage, projectCaseStudies } from "../project-data";

type PageProps = {
  params: Promise<{ slug: string }>;
};

const DEMOS = {
  "request-path": RequestPath,
  "frame-scrubber": FrameScrubber,
};

const FULL_WIDTH = "(min-width: 1392px) 1296px, 92vw";

export const dynamicParams = false;

export function generateStaticParams() {
  return projectCaseStudies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projectCaseStudies.find((item) => item.slug === slug);
  if (!project) return {};

  const title = `${project.title} — Project by ${site.name}`;
  const url = `/projects/${slug}`;
  const image = { url: `/share/${slug}.jpg`, width: 1200, height: 630, alt: `${project.title}, ${project.kind}` };
  return {
    title,
    description: project.summary,
    alternates: { canonical: url },
    openGraph: { type: "article", url, siteName: site.name, title, description: project.summary, images: [image] },
    twitter: { card: "summary_large_image", title, description: project.summary, images: [image] },
  };
}

type FigureProps = {
  image: ProjectImage;
  sizes: string;
  className?: string;
  /** For the picture at the top, which shouldn't wait for the browser to work out that it's on screen. */
  first?: boolean;
};

function Figure({ image, sizes, className = "", first = false }: FigureProps) {
  return (
    <figure className={className}>
      <Picture
        src={image.src}
        alt={image.alt}
        sizes={sizes}
        loading={first ? "eager" : "lazy"}
        fetchPriority={first ? "high" : "auto"}
        className="shot"
      />
      {image.caption && <figcaption className="mt-3 text-[0.9375rem] text-soft">{image.caption}</figcaption>}
    </figure>
  );
}

function Gallery({ title, images }: NonNullable<ProjectCaseStudy["gallery"]>) {
  if (!title) {
    return images.map((image) => <Figure key={image.src.src} image={image} sizes={FULL_WIDTH} className="mt-20 sm:mt-28" />);
  }
  return (
    // On a slow connection, lazy pictures load from three screens away. Leaving this section undrawn until it's
    // closer keeps them from slowing down the top of the page. The heights hold its place in the meantime.
    <section
      aria-labelledby="gallery"
      className="mt-20 grid gap-x-16 gap-y-8 [contain-intrinsic-block-size:auto_31rem] [content-visibility:auto] sm:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:[contain-intrinsic-block-size:auto_52rem]"
    >
      <h2 id="gallery" className="title">
        {title}
      </h2>
      <div className="grid max-w-3xl grid-cols-2 gap-4 sm:gap-10">
        {images.map((image) => (
          <Figure key={image.src.src} image={image} sizes="(min-width: 840px) 364px, 44vw" />
        ))}
      </div>
    </section>
  );
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const index = projectCaseStudies.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();

  const project = projectCaseStudies[index];
  const next = projectCaseStudies[(index + 1) % projectCaseStudies.length];
  const Demo = project.demo && DEMOS[project.demo];

  return (
    <>
      <main id="content" className="wrap pt-10 sm:pt-16">
        <h1 className="display">{project.title}</h1>
        <div className="mt-8 grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            <p className="max-w-[60ch] text-lg leading-relaxed sm:text-xl sm:leading-relaxed">{project.summary}</p>
            <div className="mt-8">
              <ProjectLinks project={project} />
            </div>
          </div>
          <dl className="grid content-start gap-4">
            <div>
              <dt className="font-[640]">What it is</dt>
              <dd className="text-soft">{project.kind}</dd>
            </div>
            <div>
              <dt className="font-[640]">My part</dt>
              <dd className="text-soft">{project.role}</dd>
            </div>
            <div>
              <dt className="font-[640]">Built with</dt>
              <dd className="text-soft">{project.technologies.join(", ")}</dd>
            </div>
          </dl>
        </div>

        <Figure image={project.image} sizes={FULL_WIDTH} first className="mt-12 sm:mt-16" />

        {Demo && (
          <div className="mt-16 sm:mt-24">
            <Demo />
          </div>
        )}

        <section aria-labelledby="decisions" className="mt-20 sm:mt-28">
          <h2 id="decisions" className="title">
            How it’s put together
          </h2>
          <div className="mt-10 grid gap-x-16 gap-y-10 sm:mt-12 md:grid-cols-2">
            {project.decisions.map(({ title, body }) => (
              <div key={title}>
                <h3 className="heading">{title}</h3>
                <p className="mt-2.5 max-w-[58ch] text-soft">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {project.gallery && <Gallery {...project.gallery} />}
      </main>

      <nav aria-label="Next project" className="wrap section">
        <p className="text-soft">Next project</p>
        <Link href={`/projects/${next.slug}`} className="title link mt-2 inline-block">
          {next.title}
        </Link>
      </nav>
    </>
  );
}
