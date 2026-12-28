import { site } from "@/data/site";
import { getProjects, type Project } from "@/lib/content";

// What the resume page and the Word version (app/resume.docx/route.ts) both use.

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

/** The links under your name. Social links still set to the template's "your-…" are left out. */
export function getResumeLinks() {
  return [site.publicUrl, ...site.socials.map((s) => s.href)]
    .filter((href) => !href.includes("/your-"))
    .map((href) => ({ href, label: bare(href) }));
}

export function getResumeProjects() {
  return getProjects().slice(0, 3);
}

/** "Nov 2026 to now" reads as "Nov 2026 – Present" on a resume; no duration, just the year. */
export function projectPeriod(project: Project) {
  if (!project.duration) return String(project.year);
  return project.duration.replace(/ to now$/, " – Present").replace(/ to /, " – ");
}

/** The one sentence the resume shows for a project: its first resume bullet, or its summary. */
export function projectLine(project: Project) {
  return project.resume[0] ?? project.summary;
}
