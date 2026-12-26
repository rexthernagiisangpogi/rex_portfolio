import { PinnedChapter } from "@/components/chapters/Chapter";
import { WorkRunner } from "@/components/chapters/WorkRunner";
import { WorksHud } from "@/components/chapters/WorksHud";
import { workStops } from "@/components/experience/state";
import { getProjects } from "@/lib/content";

/**
 * Chapter 4: your projects on curved screens over a dig-site grid (drawn by the 3D scene);
 * scrolling turns the ring. This overlay names the project in front and links to every page.
 */
export function WorkChapter() {
  const projects = getProjects();
  const works = projects.map((p) => ({
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    year: p.year,
    tools: p.tools,
    cover: p.cover,
    coverAlt: p.coverAlt,
    live: Boolean(p.app),
  }));

  return (
    <PinnedChapter
      id="work"
      length={Math.max(3, 1 + projects.length * 1.3)}
      stops={workStops(projects.length)}
      label="My projects"
      className="justify-end pb-[11.5rem] sm:pb-[13.25rem]"
    >
      <WorksHud works={works} />
      <WorkRunner />
    </PinnedChapter>
  );
}
