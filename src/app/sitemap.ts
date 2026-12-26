import type { MetadataRoute } from "next";
import { site } from "./data/site";
import { projectCaseStudies } from "./projects/project-data";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url }, ...projectCaseStudies.map(({ slug }) => ({ url: `${site.url}/projects/${slug}` }))];
}
