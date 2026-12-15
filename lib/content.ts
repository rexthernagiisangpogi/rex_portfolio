import { projects as allProjects } from "#site/content";
import { allSkills } from "@/data/skills";
import { projectTypeLabels } from "@/lib/project-types";
import type { Project } from "#site/content";

export type { Project } from "#site/content";
export { projectTypeLabels, type ProjectType } from "@/lib/project-types";

const isProd = process.env.NODE_ENV === "production";

/**
 * Published projects. Featured projects come first, then the rest, each newest first.
 * Drafts show up in development only.
 */
export function getProjects() {
  return allProjects
    .filter((p) => !(isProd && p.draft))
    .sort(
      (a, b) => Number(b.featured) - Number(a.featured) || +new Date(b.date) - +new Date(a.date),
    );
}

export function getProject(slug: string) {
  return getProjects().find((p) => p.slug === slug);
}

/** The projects before and after this one in the list, wrapping round at the ends. */
export function getAdjacentProjects(slug: string) {
  const list = getProjects();
  const index = list.findIndex((p) => p.slug === slug);
  if (index === -1 || list.length < 2) return { previous: undefined, next: undefined };
  const next = list[(index + 1) % list.length];
  const previous = list[(index - 1 + list.length) % list.length];
  return { next, previous: previous === next ? undefined : previous };
}

/** Look up project titles for a list of slugs, skipping any that don't exist. */
export function getProjectRefs(slugs: readonly string[]) {
  const list = getProjects();
  return slugs
    .map((slug) => list.find((p) => p.slug === slug))
    .filter((p): p is Project => Boolean(p))
    .map((p) => ({ slug: p.slug, title: p.title }));
}

/** The projects whose `tools` list includes this skill (case-insensitive). */
export function getSkillUsage(skill: string) {
  const key = skill.toLowerCase();
  return getProjects().filter((p) => p.tools.some((t) => t.toLowerCase() === key));
}

export function getSkillCount() {
  return allSkills.length;
}

/** The serialisable subset of a project that the client-side project grid needs. */
export function toCardProject(p: Project) {
  return {
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    year: p.year,
    typeLabel: projectTypeLabels[p.type],
    tools: p.tools,
    cover: p.cover,
    coverAlt: p.coverAlt,
  };
}

export type CardProject = ReturnType<typeof toCardProject>;
