"use client";

import { useEffect, useRef } from "react";

import { darkness } from "@/components/experience/scene/ground";
import { smooth, xp } from "@/components/experience/state";

const DAY = [58, 78, 29];
const BLACK = [17, 17, 17];

/** How far each layer slides per chapter, in % of the screen: near things pass faster. */
const LAYERS = [
  { name: "far", slide: 0.8, sway: 0.15 },
  { name: "mid", slide: 2, sway: 0.4 },
  { name: "near", slide: 4, sway: 0.9 },
] as const;

/**
 * The dinosaur landscape behind the 3D scene: by day for your name, the intro and the
 * contact form; the same place at night behind the projects. Scrolling walks you past it.
 * The drawings come from scripts/scenery/build.py.
 */
export function Scenery() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const layers = [...el.querySelectorAll<HTMLElement>("[data-layer]")];
    const [day, night] = el.querySelectorAll<HTMLElement>("[data-time]");
    let frame = 0;
    let swayX = 0;
    let last = "";

    const tick = () => {
      frame = requestAnimationFrame(tick);
      const c = xp.c;
      swayX += (xp.pointer.x - swayX) * 0.05;
      const key = `${c.toFixed(4)} ${swayX.toFixed(3)}`;
      if (key === last) return;
      last = key;

      const dark = darkness(c);
      const mix = DAY.map((v, i) => Math.round(v + (BLACK[i] - v) * dark));
      el.style.backgroundColor = `rgb(${mix.join(" ")})`;
      // By day until the T-Rex, whose chapter looks down at the ground from above.
      const byDay = c < 6 ? 1 - smooth(c, 2.7, 2.98) : smooth(c, 9.2, 9.6);
      const byNight = smooth(c, 3.82, 4.02) * (1 - smooth(c, 4.95, 5));
      day.style.opacity = byDay.toFixed(3);
      night.style.opacity = byNight.toFixed(3);
      day.style.visibility = byDay > 0.002 ? "visible" : "hidden";
      night.style.visibility = byNight > 0.002 ? "visible" : "hidden";

      const walked = c < 3.5 ? c : c < 6 ? c - 4 : c - 10;
      layers.forEach((layer, i) => {
        const { slide, sway } = LAYERS[i % LAYERS.length];
        layer.style.transform = `translate3d(${(-walked * slide - swayX * sway).toFixed(3)}vw, 0, 0)`;
      });
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden bg-[#3a4e1d]">
      {["day", "night"].map((time) => (
        <div key={time} data-time={time} className="absolute inset-0" style={{ opacity: 0 }}>
          {LAYERS.map(({ name }) => (
            <div
              key={name}
              data-layer
              // Wider than the screen on both sides, so sliding never shows an edge.
              className="absolute inset-y-0 -right-[14vw] -left-[3vw] bg-cover bg-bottom bg-no-repeat will-change-transform"
              style={{ backgroundImage: `url(/images/scenery/${time}-${name}.webp)` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
