import type { ReactNode } from "react";

import { groundOf, type ChapterId } from "@/lib/navigation";
import { cn } from "@/lib/utils";

/**
 * A pinned chapter: the section is `length` screens tall and its content stays fixed on screen
 * while you scroll through it, so the camera and text can play out. The 3D scene shows through
 * it. Content ignores the pointer (the 3D screens behind it can be clicked) except where
 * children opt back in.
 */
export function PinnedChapter({
  id,
  length,
  label,
  stops,
  className,
  children,
}: {
  id: ChapterId;
  length: number;
  label: string;
  /**
   * Where there is something to read, as shares of the pinned scroll (0 to 1). A fast scroll
   * pauses at each one, so nothing flies past unread (see components/layout/SmoothScroll.tsx).
   */
  stops?: number[];
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      data-chapter={id}
      data-ground={groundOf(id)}
      data-scene
      data-pinned
      data-stops={stops?.join(" ")}
      aria-label={label}
      className="relative"
      style={{ height: `${length * 100}dvh` }}
    >
      <div
        className={cn(
          "pointer-events-none sticky top-0 flex h-dvh w-full flex-col overflow-hidden px-5 pt-20 pb-28 sm:px-10 lg:px-16",
          className,
        )}
      >
        {children}
      </div>
    </section>
  );
}

/**
 * A normal chapter: scrolls like a page, on its own ground colour. With `scene`, the 3D scene
 * shows through it instead.
 */
export function FlowChapter({
  id,
  className,
  children,
  labelledBy,
  scene,
  scenery,
}: {
  id: ChapterId;
  className?: string;
  children: ReactNode;
  labelledBy: string;
  scene?: boolean;
  /** A dinosaur landscape along the bottom of the section. */
  scenery?: "herd" | "herd-night" | "grazers" | "volcano";
}) {
  return (
    <section
      id={id}
      data-chapter={id}
      data-ground={groundOf(id)}
      data-scene={scene || undefined}
      aria-labelledby={labelledBy}
      className={cn("relative", scenery && "scenery")}
      style={scenery && { ["--scenery" as string]: `url(/images/scenery/${scenery}.webp)` }}
    >
      <div
        className={cn("mx-auto w-full max-w-page px-5 py-24 sm:px-10 md:py-36 lg:px-16", className)}
      >
        {children}
      </div>
    </section>
  );
}

/** The line under a chapter title: one or two plain sentences. */
export function ChapterLede({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("mt-5 max-w-xl text-read text-graphite", className)}>{children}</p>;
}
