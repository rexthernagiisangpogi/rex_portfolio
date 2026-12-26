import type { MetadataRoute } from "next";

import { getProjects } from "@/lib/content";
import { absoluteUrl } from "@/lib/utils";

/** Every public page, served at /sitemap.xml. New projects in content/work are added by themselves. */
export default function sitemap(): MetadataRoute.Sitemap {
  const projects = getProjects().map((p) => ({
    url: absoluteUrl(`/projects/${p.slug}`),
    lastModified: new Date(p.date),
  }));
  // The home page shows the projects, so it's as new as the newest one.
  const newest = new Date(Math.max(...projects.map((p) => p.lastModified.getTime())));

  return [
    { url: absoluteUrl("/"), ...(projects.length > 0 && { lastModified: newest }) },
    { url: absoluteUrl("/resume") },
    { url: absoluteUrl("/cv") },
    ...projects,
  ];
}
