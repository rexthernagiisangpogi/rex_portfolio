"use client";

import { useEffect, useRef } from "react";

import { useReducedMotion } from "@/components/experience/hooks";
import { clamp01, smooth, subscribe, xp } from "@/components/experience/state";
import {
  MARK,
  MARK_ARM,
  MARK_EYE,
  MARK_HEAD,
  MARK_HINGE,
  MARK_LEG_BACK,
  MARK_LEG_FRONT,
  MARK_TORSO,
} from "@/components/ui/RexMark";

/*
 * The scroll through the home chapter, 0 → 1:
 * the logo leans forward, opens its mouth, runs through the letters biting off one at a time,
 * then leaves the screen on the right. Only the logo moves; the letters stay where they are.
 */
const LEAN_FROM = 0.04;
const LEAN_TO = 0.15;
const RUN_FROM = 0.17;
const RUN_TO = 0.76; // the last letter is gone
const LEAN = 17; // degrees, forward
const GAPE = -33; // degrees, how far the head tips back with the mouth open
/** The logo turns around its feet, as a share of its width. */
const FEET = 0.42;

/** Where the teeth meet, in logo units: the point that has to reach a letter to bite it. */
const BITE = { x: 268, y: 152 };

/** The nape behind the head, kept clear of where the eye goes when the head tips back. */
const NAPE = "M0 60.2L104 25.4L124 140.1L0 140.1Z";
/** How far behind the teeth the letters are gone for good, in logo units: inside its body. */
const SWALLOW = 105;

const easeIn = (t: number) => t * t;

type Layout = {
  /** Logo units to pixels. */
  scale: number;
  logoLeft: number;
  logoBottom: number;
  /** Each letter's right edge, and the letters' box, in the same space. */
  ends: number[];
  left: number;
  top: number;
  width: number;
  height: number;
  /** How far the logo has to go to be off the screen. */
  exit: number;
};

/** A point on the logo, in pixels, once it leans by `deg` around its feet. */
function leaned(l: Layout, p: { x: number; y: number }, deg: number) {
  const a = (deg * Math.PI) / 180;
  const ox = MARK.width * FEET;
  const dx = p.x - ox;
  const dy = p.y - MARK.height;
  return {
    x: l.logoLeft + (ox + dx * Math.cos(a) - dy * Math.sin(a)) * l.scale,
    y: l.logoBottom + (dx * Math.sin(a) + dy * Math.cos(a)) * l.scale,
  };
}

/**
 * What's left of the letters after a bite up to x = `edge`: a polygon whose left side has tooth
 * marks, deepest where the mouth was.
 */
function remains(l: Layout, edge: number, mouthY: number) {
  const right = l.width + 40;
  const teeth = 5;
  const size = l.height / teeth;
  const points: string[] = [];
  for (let i = 0; i <= teeth * 6; i++) {
    const y = (i / (teeth * 6)) * l.height;
    const scallop = Math.abs(Math.sin((i / 6) * Math.PI)) * size * 0.3;
    // Away from the mouth the bite is shallower; the body covers that part.
    const away = Math.abs(y - mouthY) / l.height;
    points.push(
      `${(edge + scallop - away * away * l.height * 0.3).toFixed(1)}px ${y.toFixed(1)}px`,
    );
  }
  return `polygon(${right}px 0px, ${points.join(", ")}, ${right}px ${l.height}px)`;
}

function LogoParts() {
  return (
    <>
      <g data-part="leg-back">
        <path d={MARK_LEG_BACK} />
      </g>
      <g data-part="leg-front">
        <path d={MARK_LEG_FRONT} />
      </g>
      <path d={MARK_TORSO} />
      <path d={NAPE} />
      <g data-part="head">
        <path fillRule="evenodd" d={MARK_HEAD + MARK_EYE} />
      </g>
      <g data-part="arm">
        <path d={MARK_ARM} />
      </g>
    </>
  );
}

/**
 * Your name on the home page, with the logo standing in for the R. Scrolling makes the logo eat
 * the rest of it (see the timings above). With reduced motion the name simply stays put.
 */
export function HeroName({ rest, className }: { rest: string; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const letters = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = root.current;
    const logo = svg.current;
    const text = letters.current;
    const section = el?.closest<HTMLElement>("[data-chapter]");
    if (!el || !logo || !text || !section || reduced) return;

    // Each moving part is drawn twice: the logo itself, and its lime edge behind it.
    const parts = (name: string) => [
      ...logo.querySelectorAll<SVGGElement>(`[data-part="${name}"]`),
    ];
    const head = parts("head");
    const arm = parts("arm");
    const legBack = parts("leg-back");
    const legFront = parts("leg-front");
    const edge = logo.querySelector<SVGGElement>("[data-edge]")!;
    const move = (group: SVGGElement[], transform: string) =>
      group.forEach((g) => g.setAttribute("transform", transform));

    let layout: Layout | null = null;
    let frame = 0;
    let last = -1;
    let rise: Animation | null = null;
    let cancelled = false;

    const measure = () => {
      // The layout is read without the running transform, in the name's own coordinates.
      const box = el.getBoundingClientRect();
      const previous = logo.style.transform;
      logo.style.transform = "none";
      const l = logo.getBoundingClientRect();
      logo.style.transform = previous;
      const t = text.getBoundingClientRect();
      const node = text.firstChild;
      const ends: number[] = [];
      if (node) {
        const range = document.createRange();
        for (let i = 0; i < rest.length; i++) {
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          ends.push(range.getBoundingClientRect().right - box.left);
        }
      }
      layout = {
        scale: l.width / MARK.width,
        logoLeft: l.left - box.left,
        logoBottom: l.bottom - box.top,
        ends,
        left: t.left - box.left,
        top: t.top - box.top,
        width: t.width,
        height: t.height,
        exit: window.innerWidth - l.left + l.width * 0.6,
      };
      last = -1;
    };

    const draw = (p: number) => {
      const l = layout;
      if (!l) return;

      // First it crouches back a little, then leans into the run.
      const crouch = smooth(p, 0, LEAN_FROM) * (1 - smooth(p, LEAN_FROM, LEAN_FROM + 0.05));
      const leanIn = smooth(p, LEAN_FROM, LEAN_TO);
      const lean = LEAN * leanIn - 5 * crouch;

      const bite = leaned(l, BITE, LEAN);
      const first = l.ends[0] ?? bite.x;
      const final = l.ends[l.ends.length - 1] ?? bite.x;
      const reach = final - bite.x; // how far it has run at the last bite

      let x = 0;
      let eaten = 0; // letters gone
      let open = smooth(p, LEAN_TO - 0.05, RUN_FROM); // 0 shut, 1 wide open
      if (p > RUN_FROM && p <= RUN_TO) {
        const t = (p - RUN_FROM) / (RUN_TO - RUN_FROM);
        // It sets off gently, then keeps a steady pace.
        x = reach * (t < 0.12 ? easeIn(t / 0.12) * 0.06 : 0.06 + ((t - 0.12) / 0.88) * 0.94);
        // The mouth shuts as the teeth reach the end of each letter, then opens for the next.
        const at = bite.x + x;
        while (eaten < l.ends.length && at >= l.ends[eaten] - 0.5) eaten++;
        const from = eaten === 0 ? Math.min(first - l.height, bite.x) : l.ends[eaten - 1];
        const to = l.ends[Math.min(eaten, l.ends.length - 1)];
        const phase = to > from ? clamp01((at - from) / (to - from)) : 1;
        const opening = eaten === 0 ? 1 : smooth(phase, 0.04, 0.42);
        open = opening * (1 - smooth(phase, 0.74, 1));
      } else if (p > RUN_TO) {
        // Fed and gone: it speeds up and off the screen.
        const t = (p - RUN_TO) / (0.97 - RUN_TO);
        const rate = (reach / (RUN_TO - RUN_FROM)) * (0.97 - RUN_TO); // keep the running speed
        x = reach + rate * t + (l.exit - reach - rate) * easeIn(Math.max(0, t));
        eaten = l.ends.length;
        open = 0;
      }

      // The stride follows the ground covered, so the legs don't slide.
      const stride = (x / (MARK.height * l.scale * 0.72)) * Math.PI;
      const going = clamp01(x / (l.scale * 90));
      const hop = Math.abs(Math.sin(stride)) * going;
      logo.style.transform = `translate(${x.toFixed(2)}px, ${(-hop * l.scale * 20).toFixed(2)}px) rotate(${(lean + Math.sin(stride * 2) * 1.6 * going).toFixed(2)}deg)`;
      const swing = Math.sin(stride) * 20 * going;
      move(legBack, `rotate(${(swing + 8 * leanIn).toFixed(2)} 45 262)`);
      move(legFront, `rotate(${(-swing).toFixed(2)} 158 262)`);
      move(head, `rotate(${(GAPE * open).toFixed(2)} ${MARK_HINGE.x - 30} ${MARK_HINGE.y})`);
      move(
        arm,
        `rotate(${(-14 * open + Math.sin(stride * 2) * 8 * going).toFixed(2)} ${MARK.shoulder.x} ${MARK.shoulder.y})`,
      );
      // The edge keeps the black logo readable against the black letters it runs through.
      edge.setAttribute("stroke-width", (20 * leanIn).toFixed(1));

      const gone = Math.max(
        eaten ? l.ends[eaten - 1] : 0,
        x > 0 ? bite.x + x - SWALLOW * l.scale : 0,
      );
      text.style.visibility = eaten >= l.ends.length ? "hidden" : "";
      text.style.clipPath = gone > l.left ? remains(l, gone - l.left, bite.y - l.top) : "none";
    };

    const tick = () => {
      frame = requestAnimationFrame(tick);
      const vh = window.innerHeight;
      const r = section.getBoundingClientRect();
      if (r.bottom < 0) return;
      const p = clamp01(-r.top / Math.max(r.height - vh, vh * 0.5));
      if (p === last) return;
      draw(p);
      last = p;
    };

    // Entering: the whole name rises from behind its baseline.
    const enter = () => {
      if (!xp.entered || rise) return;
      el.style.opacity = "";
      rise = el.animate(
        [
          { transform: "translateY(110%)", clipPath: "inset(-30% -100vw 110% -100vw)" },
          { transform: "none", clipPath: "inset(-30% -100vw -10% -100vw)" },
        ],
        { duration: 1300, delay: 350, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" },
      );
    };
    let unsubscribe = () => {};
    if (!xp.entered) {
      el.style.opacity = "0";
      unsubscribe = subscribe(enter);
    }

    const observer = new ResizeObserver(measure);
    document.fonts.ready.then(() => {
      if (cancelled) return;
      measure();
      observer.observe(el);
      window.addEventListener("resize", measure);
      tick();
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measure);
      unsubscribe();
      rise?.cancel();
      el.style.opacity = "";
      logo.style.transform = "";
      text.style.clipPath = "";
      text.style.visibility = "";
      for (const g of [...head, ...arm, ...legBack, ...legFront]) g.removeAttribute("transform");
      edge.setAttribute("stroke-width", "0");
    };
  }, [reduced, rest]);

  return (
    <span ref={root} aria-hidden className={className}>
      <svg
        ref={svg}
        viewBox={`0 0 ${MARK.width} ${MARK.height}`}
        fill="currentColor"
        className="relative z-1 mr-[0.04em] inline-block h-[1.12em] w-auto overflow-visible align-baseline text-mark will-change-transform"
        style={{ transformOrigin: `${FEET * 100}% 100%` }}
      >
        <g
          data-edge
          className="text-paper"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth={0}
          strokeLinejoin="round"
        >
          <LogoParts />
        </g>
        <LogoParts />
      </svg>
      <span ref={letters} className="inline-block">
        {rest}
      </span>
    </span>
  );
}
