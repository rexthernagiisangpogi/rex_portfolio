import type { MetadataRoute } from "next";

import { getProjects } from "@/lib/content";
import { absoluteUrl } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/resume"].map((path) => ({
    url: absoluteUrl(path),
    lastModified: new Date(),
  }));

  const projects = getProjects().map((p) => ({
    url: absoluteUrl(`/projects/${p.slug}`),
    lastModified: new Date(p.date),
  }));

  return [...pages, ...projects];
}
