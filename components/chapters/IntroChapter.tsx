import { PinnedChapter } from "@/components/chapters/Chapter";
import { Kinetic } from "@/components/experience/Kinetic";
import { about } from "@/data/about";

const big =
  "block font-display text-section font-black uppercase leading-[0.95] tracking-[-0.015em]";
const small = "block text-[clamp(1.4rem,0.9rem+2vw,2.6rem)] font-light leading-tight";

/** Chapter 1: the statement, huge capitals and small lowercase in turn. You stand to the right. */
export function IntroChapter() {
  return (
    <PinnedChapter id="intro" length={1.8} label="What I do" className="justify-center">
      <div className="max-w-[46rem]">
        <Kinetic as="h2" mode="pinned">
          <span className={small}>I build apps that can</span>
          <span className={big}>see, listen</span>
          <span className={small}>and</span>
          <span className={big}>help people.</span>
        </Kinetic>
        <Kinetic as="p" mode="pinned" className="mt-8 max-w-md text-read text-graphite">
          {about.intro}
        </Kinetic>
      </div>
    </PinnedChapter>
  );
}
