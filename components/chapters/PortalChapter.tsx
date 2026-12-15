import { PinnedChapter } from "@/components/chapters/Chapter";
import { Kinetic } from "@/components/experience/Kinetic";

/**
 * Chapter 3: a T-Rex made of dots walks in from below (drawn by the 3D scene) and bursts
 * apart as the projects come into view. One word over it.
 */
export function PortalChapter() {
  return (
    <PinnedChapter
      id="portal"
      length={2.2}
      label="Projects"
      className="items-center justify-center text-center"
    >
      <Kinetic
        as="h2"
        mode="pinned"
        className="font-display text-[clamp(2.75rem,0.8rem+8.5vw,9rem)] leading-[0.9] font-black tracking-[-0.01em] uppercase"
      >
        Projects
      </Kinetic>
    </PinnedChapter>
  );
}
