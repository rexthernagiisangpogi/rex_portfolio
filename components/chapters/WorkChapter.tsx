import { PinnedChapter } from "@/components/chapters/Chapter";
import { WorksHud } from "@/components/chapters/WorksHud";
import { Footprint } from "@/components/ui/RexMark";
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
  const ticker = Array.from({ length: 8 }, () => "Selected works");

  return (
    <PinnedChapter
      id="work"
      length={Math.max(2.4, projects.length * 0.9)}
      label="Selected works"
      className="justify-end pb-36 sm:pb-40"
    >
      <WorksHud works={works} />
      {/* A lime tape along the bottom, like the rope around a dig site. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-[5.25rem] -rotate-1 overflow-hidden bg-lime py-2 text-black sm:bottom-24"
      >
        <div className="marquee flex w-max items-center gap-8 font-display text-sm font-black tracking-[0.04em] uppercase">
          {[...ticker, ...ticker].map((t, i) => (
            <span key={i} className="flex items-center gap-8">
              {t}
              <Footprint className="size-[1.125rem] rotate-90" />
            </span>
          ))}
        </div>
      </div>
    </PinnedChapter>
  );
}
