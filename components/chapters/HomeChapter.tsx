import { ArrowDown, FileText } from "lucide-react";
import Link from "next/link";

import { PinnedChapter } from "@/components/chapters/Chapter";
import { HeroFallback } from "@/components/chapters/HeroFallback";
import { HeroName } from "@/components/chapters/HeroName";
import { Button } from "@/components/ui/Button";
import { site } from "@/data/site";

/**
 * Chapter 0: your name, huge, over the jungle, with your logo standing in for the R. It sits over
 * your photo; as you scroll on, the logo eats the other letters and runs off the screen.
 */
export function HomeChapter() {
  return (
    <PinnedChapter id="home" length={2.2} label="Introduction" className="justify-between">
      <HeroFallback />
      <h1 className="relative mt-[6vh] text-center sm:mt-[3vh]">
        <span className="sr-only">{site.fullName}</span>
        <HeroName
          rest={site.name.slice(1)}
          className="block font-display text-[clamp(2.6rem,0.3rem+12.6vw,15rem)] leading-[0.86] font-black tracking-[-0.02em] whitespace-nowrap uppercase"
        />
      </h1>

      <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div
          className="appear-after max-w-sm rounded-md bg-paper/85 px-3 py-2 text-center backdrop-blur-[2px] sm:bg-transparent sm:p-0 sm:text-left sm:backdrop-blur-none"
          style={{ ["--delay" as string]: "1.2s" }}
        >
          <p className="text-lede font-bold">{site.role}</p>
          <p className="mt-1 text-graphite">
            Based in {site.location}. {site.availability.text}.
          </p>
        </div>
        {/* Three buttons only fit a phone with less padding, and without the Resume icon. */}
        <div className="pointer-events-auto flex gap-3 max-sm:flex-wrap max-sm:justify-center max-sm:gap-2 [&>a]:max-sm:px-4">
          <Button asChild>
            <a href="#work">
              See my work
              <ArrowDown aria-hidden />
            </a>
          </Button>
          <Button asChild variant="outline" className="max-sm:bg-paper">
            <Link href="/resume">
              <FileText aria-hidden className="max-sm:hidden" />
              Resume
            </Link>
          </Button>
          <Button asChild variant="outline" className="max-sm:bg-paper">
            <Link href="/cv" aria-label="Curriculum Vitae">
              CV
            </Link>
          </Button>
        </div>
      </div>
    </PinnedChapter>
  );
}
