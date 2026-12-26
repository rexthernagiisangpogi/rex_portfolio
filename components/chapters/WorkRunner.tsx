"use client";

import { useEffect, useRef } from "react";

import { Rider, RIDER_SEAT } from "@/components/chapters/Rider";
import { clamp01, xp } from "@/components/experience/state";
import {
  Footprint,
  MARK,
  MARK_ARM,
  MARK_EYE,
  MARK_HEAD,
  MARK_LEG_BACK,
  MARK_LEG_FRONT,
  MARK_NAPE,
  MARK_TORSO,
} from "@/components/ui/RexMark";
import { chapterIndex } from "@/lib/navigation";

const WORK = chapterIndex("work");
const PRINTS = 28;
/** Where the run starts and ends, as shares of the screen's width. */
const FROM = 0.03;
const TO = 0.97;

/**
 * Along the bottom of the projects, your logo runs from the first project to the last as you
 * scroll, with a small you on its back, leaving footprints behind it.
 */
export function WorkRunner() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const rex = el?.querySelector<SVGSVGElement>("[data-rex]");
    if (!el || !rex) return;
    const part = (name: string) => el.querySelector<SVGElement>(`[data-part="${name}"]`)!;
    const back = part("back");
    const front = part("front");
    const rider = part("rider");
    const prints = [...el.querySelectorAll<SVGElement>("[data-print]")];
    let frame = 0;
    let at = -1;
    let lean = 0;

    const tick = () => {
      frame = requestAnimationFrame(tick);
      const goal = clamp01(xp.pins[WORK] ?? 0);
      const speed = at < 0 ? 0 : goal - at;
      const leanGoal = Math.max(-14, Math.min(14, speed * 2200));
      if (Math.abs(speed) < 0.00001 && at >= 0 && Math.abs(lean) < 0.05) return;
      at = goal;
      lean += (leanGoal - lean) * 0.15;

      const x = (FROM + (TO - FROM) * at) * el.clientWidth - rex.clientWidth * 0.9 * at;
      const stride = (x / (rex.clientHeight * 0.72)) * Math.PI;
      // The legs close up as it comes to a stop.
      const going = Math.min(1, Math.abs(lean) / 5);
      const swing = Math.sin(stride) * 24 * going;
      const hop = Math.abs(Math.sin(stride)) * 5 * going;
      rex.style.transform = `translate3d(${x.toFixed(1)}px, ${(-hop).toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`;
      back.setAttribute("transform", `rotate(${swing.toFixed(1)} 45 262)`);
      front.setAttribute("transform", `rotate(${(-swing).toFixed(1)} 158 262)`);
      // He leans back as it speeds up and rocks with each step; his hand and leg hold on.
      const rock = (Math.abs(Math.cos(stride)) - 0.5) * 5 * going - lean * 0.45;
      rider.setAttribute("transform", `rotate(${rock.toFixed(1)} ${RIDER_SEAT.x} ${RIDER_SEAT.y})`);
      prints.forEach((p, i) => {
        const behind = (FROM + ((TO - FROM) * (i + 0.5)) / PRINTS) * el.clientWidth < x;
        p.style.opacity = behind ? "1" : "0.16";
      });
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      ref={root}
      aria-hidden
      className="absolute inset-x-0 bottom-[4.75rem] h-14 text-lime motion-reduce:hidden sm:bottom-[5.5rem] sm:h-16"
    >
      <div
        className="absolute bottom-0 flex justify-between"
        style={{ left: `${FROM * 100}%`, right: `${(1 - TO) * 100}%` }}
      >
        {Array.from({ length: PRINTS }, (_, i) => (
          <Footprint
            key={i}
            data-print
            className={`size-3.5 transition-opacity duration-300 sm:size-4 ${
              i % 2
                ? "translate-y-0.5 rotate-[98deg]"
                : "-translate-y-1 rotate-[82deg] max-sm:hidden"
            }`}
            style={{ opacity: 0.16 }}
          />
        ))}
      </div>
      <svg
        data-rex
        viewBox={`0 0 ${MARK.width} ${MARK.height}`}
        fill="currentColor"
        className="absolute bottom-1.5 left-0 h-13 w-auto overflow-visible will-change-transform sm:h-16"
        style={{ transformOrigin: "42% 100%" }}
      >
        <path data-part="back" d={MARK_LEG_BACK} />
        <path data-part="front" d={MARK_LEG_FRONT} />
        <path d={MARK_TORSO} />
        <path d={MARK_NAPE} />
        <path fillRule="evenodd" d={MARK_HEAD + MARK_EYE} />
        <path d={MARK_ARM} />
        <Rider />
      </svg>
    </div>
  );
}
