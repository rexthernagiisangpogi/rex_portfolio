"use client";

import { useEffect } from "react";

import { publishIndex, publishWork, clamp01, workTurn, xp } from "@/components/experience/state";
import { chapterIndex } from "@/lib/navigation";

const WORK = chapterIndex("work");

/**
 * Measures the home chapters (every element with data-chapter, in page order) and turns the
 * scroll position into xp.c, xp.pins, xp.index and xp.work once per frame. Also tracks the
 * pointer for parallax.
 */
export function ScrollDriver() {
  useEffect(() => {
    let sections: { top: number; height: number }[] = [];
    let frame = 0;

    const measure = () => {
      const y = window.scrollY;
      sections = [...document.querySelectorAll<HTMLElement>("[data-chapter]")].map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top + y, height: r.height };
      });
    };

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (sections.length === 0) return;
      const y = window.scrollY;
      const vh = window.innerHeight;

      let c = 0;
      const pins: number[] = [];
      sections.forEach((s, i) => {
        pins[i] = clamp01((y - s.top) / Math.max(s.height - vh, vh * 0.5));
        if (y >= s.top - 1) c = i + clamp01((y - s.top) / s.height);
      });
      xp.c = c;
      xp.pins = pins;
      publishIndex(Math.min(sections.length - 1, Math.floor(c + 0.12)));
      xp.workTurn = workTurn(pins[WORK] ?? 0, xp.workCount);
      publishWork(Math.round(xp.workTurn));
    };

    const onPointer = (e: PointerEvent) => {
      xp.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      xp.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("pointermove", onPointer, { passive: true });
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return null;
}
