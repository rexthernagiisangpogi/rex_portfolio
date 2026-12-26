import { FlowChapter } from "@/components/chapters/Chapter";
import { Kinetic } from "@/components/experience/Kinetic";
import { Activity } from "@/components/sections/Activity";
import { Footprint } from "@/components/ui/RexMark";
import { journey } from "@/data/journey";

/** The timeline as a trail of footprints walking down the page, to where you're headed. */
export function JourneyChapter() {
  return (
    <FlowChapter id="journey" labelledBy="journey-title" scenery="volcano">
      <Kinetic as="h2" mode="reveal" id="journey-title" className="section-title">
        My journey so far.
      </Kinetic>

      <ol className="relative mt-12 ml-4 max-w-2xl border-l-2 border-dashed border-rule">
        {journey.map((step, i) => {
          const last = i === journey.length - 1;
          return (
            <li key={step.title} className="relative pb-12 pl-10 last:pb-0">
              <span
                aria-hidden
                className={
                  last
                    ? "absolute -top-1 -left-[1.1rem] grid size-8 place-items-center rounded-full bg-black text-lime"
                    : "absolute top-0 -left-[0.8rem] grid size-6 place-items-center bg-paper"
                }
              >
                <Footprint
                  className={
                    last
                      ? "size-4 rotate-180"
                      : i % 2 === 0
                        ? "size-5 rotate-[172deg]"
                        : "size-5 rotate-[188deg]"
                  }
                />
              </span>
              <p className="label text-graphite">{step.when}</p>
              <h3 className="mt-1 font-display text-lg font-black uppercase">{step.title}</h3>
              <p className="mt-1.5 text-graphite">{step.body}</p>
              {"note" in step && (
                <p className="mt-3 inline-block rounded-full bg-lime px-3.5 py-1 font-semibold">
                  {step.note}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <div className="max-w-2xl">
        <Activity />
      </div>
    </FlowChapter>
  );
}
