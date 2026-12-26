"use client";

import type Lenis from "lenis";
import type { LenisOptions } from "lenis";
import { ReactLenis, useLenis } from "lenis/react";
import { useReducedMotion } from "motion/react";
import { useEffect, type ReactNode } from "react";

/*
 * How the wheel and trackpad feel. A hard flick used to run through several sections at once;
 * now it can only get so far ahead, and it pauses where there is something to read.
 */
/** Scroll distance per unit of wheel movement. */
const SENSITIVITY = 0.75;
/** The most one wheel event can add, in pixels. */
const MAX_STEP = 110;
/** How far the target may run ahead of the page, as a share of the screen: the top speed. */
const MAX_LEAD = 0.32;
/** Scrolling faster than this lead counts as a rush, and gets the pause below. */
const RUSH = 0.1;
/** How long a rushed scroll waits at a reading stop, in milliseconds. */
const PAUSE = 1000;

let active: Lenis | null = null;
let stops: number[] = [];
let heldUntil = 0;

/** The reading stops on this page (data-stops on pinned chapters), in pixels from the top. */
function measureStops() {
  stops = [...document.querySelectorAll<HTMLElement>("[data-stops]")].flatMap((el) => {
    const r = el.getBoundingClientRect();
    const top = r.top + window.scrollY;
    return (el.dataset.stops ?? "")
      .split(" ")
      .map((s) => Math.round(top + Number(s) * (r.height - window.innerHeight)));
  });
}

type ScrollData = Parameters<NonNullable<LenisOptions["virtualScroll"]>>[0];

/** Limits each wheel event before Lenis acts on it. Touch scrolling is left to the phone. */
function steady(data: ScrollData) {
  const { event } = data;
  const lenis = active;
  if (!lenis || lenis.isStopped || !event.type.includes("wheel") || event.ctrlKey) return true;
  if ((event.target as Element | null)?.closest?.("[data-lenis-prevent]")) return true;
  if (Math.abs(data.deltaX) > Math.abs(data.deltaY)) return true;

  const now = performance.now();
  if (now < heldUntil) {
    if (event.cancelable) event.preventDefault();
    return false;
  }

  const vh = window.innerHeight;
  const here = lenis.animatedScroll;
  const from = lenis.targetScroll;
  const step = Math.max(-MAX_STEP, Math.min(MAX_STEP, data.deltaY * SENSITIVITY));
  const down = step > 0;
  let to = from + step;
  to = down
    ? Math.min(to, Math.max(from, here + vh * MAX_LEAD))
    : Math.max(to, Math.min(from, here - vh * MAX_LEAD));

  if (Math.abs(to - here) > vh * RUSH) {
    const stop = down
      ? stops.find((s) => s > from + 1 && s <= to)
      : stops.findLast((s) => s < from - 1 && s >= to);
    if (stop !== undefined) {
      to = stop;
      heldUntil = now + PAUSE;
    }
  }

  // Lenis ignores an event that moves nothing, and the browser would then scroll by itself.
  if (Math.abs(to - from) < 0.5) {
    if (event.cancelable) event.preventDefault();
    return false;
  }
  data.deltaY = to - from;
  return true;
}

const options: LenisOptions = { lerp: 0.09, virtualScroll: steady };

/** Gives `steady` the page's scroller and its reading stops. */
function ReadingPace() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    active = lenis;
    measureStops();
    const observer = new ResizeObserver(measureStops);
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      active = null;
      stops = [];
    };
  }, [lenis]);

  return null;
}

/**
 * Same-page "#section" links: scroll there smoothly (Lenis honours scroll-margin-top, so the
 * section clears the mobile top bar), update the URL, and move keyboard focus to it.
 */
function AnchorLinks() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href^='#']");
      const hash = link?.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;

      e.preventDefault();
      // Lenis already stops short by the target's scroll-margin-top.
      lenis.scrollTo(target);
      history.pushState(null, "", hash);
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [lenis]);

  return null;
}

/** Lenis smooth scrolling, switched off for people who ask for reduced motion. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return <>{children}</>;
  return (
    <ReactLenis root options={options}>
      <ReadingPace />
      <AnchorLinks />
      {children}
    </ReactLenis>
  );
}
