"use client";

import gsap from "gsap";
import { useLenis } from "lenis/react";
import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

import { useSceneReady } from "@/components/experience/hooks";
import { markEntered } from "@/components/experience/state";
import {
  MARK,
  MARK_ARM,
  MARK_EYE,
  MARK_HEAD,
  MARK_HINGE,
  MARK_JAW,
  MARK_NAPE,
} from "@/components/ui/RexMark";
import { site } from "@/data/site";
import { createIntroSound, type IntroSound } from "@/lib/intro-sound";
import { cn } from "@/lib/utils";

const SEEN_KEY = "rx-entered";
const LINES = [
  ["Welcome", "to"],
  ["my", "portfolio"],
];

// Head poses, in logo units: lifted and tipped back around the corner of the mouth.
const OPEN = { y: -24, rotation: -12 };
const ROAR = { y: -40, rotation: -21 };
const HINGE = `${MARK_HINGE.x} ${MARK_HINGE.y}`;
const ARM_ORIGIN = `${MARK.shoulder.x} ${MARK.shoulder.y}`;
/** Where the words disappear: just inside the open mouth. */
const MOUTH = { x: 200, y: 140 };
/** Where the roar comes from, and where the glass breaks. */
const ROAR_FROM = { x: 300, y: 128 };

/** A short arc bulging to the right, centred on the roar: one ring of sound. */
const ringPath = (() => {
  const r = 30;
  const a = (55 * Math.PI) / 180;
  const x = ROAR_FROM.x + r * Math.cos(a);
  return `M${x} ${ROAR_FROM.y - r * Math.sin(a)}A${r} ${r} 0 0 1 ${x} ${ROAR_FROM.y + r * Math.sin(a)}`;
})();

const noop = () => () => {};

/** Seen the intro this session already? Set before paint by the script in app/layout.tsx. */
function useAlreadyEntered() {
  return useSyncExternalStore(
    noop,
    () => document.documentElement.dataset.entered === "1",
    () => false,
  );
}

type Point = [number, number];
type Shard = { points: Point[]; left: number; top: number; width: number; height: number };
type Glass = {
  shards: Shard[];
  impact: Point;
  width: number;
  height: number;
  /** How far the logo stepped right, to the centre, before it roared. */
  shift: number;
};

/**
 * Breaks a w × h screen into glass shards around the impact point: wedges radiating out,
 * cut by three rough rings. The outer pieces reach the screen's edges and corners, so the
 * shards cover the whole screen with no gaps.
 */
function breakGlass(w: number, h: number, [px, py]: Point, shift: number): Glass {
  const TAU = Math.PI * 2;
  const slices = w < 700 ? 9 : 12;
  const random = (a: number, b: number) => a + Math.random() * (b - a);
  // Distance from the impact point to the screen's edge, in direction a.
  const toEdge = (a: number) => {
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const tx = dx > 0 ? (w - px) / dx : dx < 0 ? -px / dx : Infinity;
    const ty = dy > 0 ? (h - py) / dy : dy < 0 ? -py / dy : Infinity;
    return Math.min(tx, ty) + 2;
  };
  const along = (a: number, d: number): Point => [px + Math.cos(a) * d, py + Math.sin(a) * d];

  const start = random(0, TAU);
  const angles = Array.from(
    { length: slices },
    (_, i) => start + ((i + random(-0.25, 0.25)) / slices) * TAU,
  );
  const rings = [0.14, 0.38, 0.68].map((f) =>
    angles.map((a) => along(a, toEdge(a) * random(f - 0.05, f + 0.05))),
  );
  const edge = angles.map((a) => along(a, toEdge(a)));
  const corners: Point[] = [
    [-2, -2],
    [w + 2, -2],
    [w + 2, h + 2],
    [-2, h + 2],
  ];

  const shards: Shard[] = [];
  const add = (points: Point[]) => {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const left = Math.floor(Math.min(...xs));
    const top = Math.floor(Math.min(...ys));
    shards.push({
      points,
      left,
      top,
      width: Math.ceil(Math.max(...xs)) - left,
      height: Math.ceil(Math.max(...ys)) - top,
    });
  };
  const last = rings.length - 1;
  for (let i = 0; i < slices; i++) {
    const j = (i + 1) % slices;
    const from = angles[i];
    const to = j === 0 ? angles[0] + TAU : angles[j];
    add([[px, py], rings[0][i], rings[0][j]]);
    for (let r = 1; r <= last; r++)
      add([rings[r - 1][i], rings[r][i], rings[r][j], rings[r - 1][j]]);
    // The screen's corners that fall inside this wedge, in order.
    const inside = corners
      .map((c) => {
        let a = Math.atan2(c[1] - py, c[0] - px);
        while (a < from) a += TAU;
        return { c, a };
      })
      .filter((o) => o.a < to)
      .sort((x, y) => x.a - y.a)
      .map((o) => o.c);
    add([rings[last][i], edge[i], ...inside, edge[j], rings[last][j]]);
  }
  return { shards, impact: [px, py], width: w, height: h, shift };
}

/**
 * Your logo beside the greeting. `live` is the copy the intro animates; the others are still
 * frames of the roar, cut into shards when the screen breaks.
 */
function Stage({
  live,
  roaring,
  shift = 0,
}: {
  live?: boolean;
  roaring?: boolean;
  shift?: number;
}) {
  return (
    <div
      data-stage={live || undefined}
      className="gate-scenery absolute inset-0 flex items-center justify-center gap-[clamp(0.75rem,2vw,2rem)] px-5 text-lime"
    >
      <svg
        data-logo={live || undefined}
        viewBox={`0 0 ${MARK.width} ${MARK.height}`}
        fill="currentColor"
        aria-hidden
        className="relative z-10 h-[clamp(6rem,3rem+12vw,13rem)] w-auto shrink-0 overflow-visible"
        style={{ transform: live ? "translateX(-150vw)" : `translateX(${shift}px)` }}
      >
        <path d={MARK_NAPE} />
        <path d={MARK_JAW} />
        <path data-arm={live || undefined} d={MARK_ARM} />
        <path
          data-head={live || undefined}
          fillRule="evenodd"
          d={MARK_HEAD + MARK_EYE}
          transform={
            roaring
              ? `translate(0 ${ROAR.y}) rotate(${ROAR.rotation} ${MARK_HINGE.x} ${MARK_HINGE.y})`
              : undefined
          }
        />
        {live &&
          [0, 1, 2, 3].map((i) => (
            <path
              key={i}
              data-ring
              d={ringPath}
              fill="none"
              stroke="currentColor"
              strokeWidth={7}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              opacity={0}
            />
          ))}
      </svg>
      <p
        data-words={live || undefined}
        aria-hidden
        className={cn(
          live && "appear-after",
          "relative font-display text-[clamp(1.3rem,0.6rem+3.4vw,3.6rem)] leading-[1.02] font-black tracking-[-0.01em] text-white uppercase",
          !live && "invisible",
        )}
      >
        {LINES.map((words, l) => (
          <span key={l} className="block whitespace-nowrap">
            {words.map((word, w) => (
              <span key={word}>
                {w > 0 && " "}
                <span className="inline-block">
                  {[...word].map((ch, c) => (
                    <span key={c} data-char={live || undefined} className="inline-block">
                      {ch}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        ))}
      </p>
    </div>
  );
}

/**
 * The intro, each time someone arrives or refreshes: "Welcome to my portfolio" appears, then your logo walks in
 * from the left, opens its mouth and eats the words, closes, steps to the middle and waves,
 * then roars, and the screen shatters onto the home page. If the 3D scene is still loading after the roar, the screen
 * holds until it's ready (or 8 seconds have passed). Scrolling is locked meanwhile; "Skip
 * intro" goes straight in. Where the browser keeps pages silent until a first click, tap or key,
 * the sound joins in at that moment. Never shown with reduced motion (the parent passes enabled=false).
 */
export function Gate({ enabled, waitForScene }: { enabled: boolean; waitForScene: boolean }) {
  const lenis = useLenis();
  const ready = useSceneReady();
  const alreadyEntered = useAlreadyEntered();
  const skip = !enabled || alreadyEntered;
  const [closed, setClosed] = useState(false);
  const open = !skip && !closed;
  const [timedOut, setTimedOut] = useState(false);
  const [roared, setRoared] = useState(false);
  const [glass, setGlass] = useState<Glass | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const shift = useRef(0);
  /** The browser is holding the sound back until the first click, tap or key. */
  const [held, setHeld] = useState(false);
  /** Whether it was held when the sound icon was pressed. */
  const pressedWhileHeld = useRef(false);
  const sound = useRef<IntroSound | null>(null);
  const [stage, setStage] = useState<"waiting" | "playing">("waiting");
  const [muted, setMuted] = useState(false);
  const loaded = !waitForScene || ready || timedOut;
  // The icon never claims a sound nobody hears.
  const audible = !muted && !held;

  // With no intro to show, the visitor is in straight away.
  useEffect(() => {
    if (skip) markEntered();
  }, [skip]);

  // Lock scrolling while the intro plays.
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    root.current?.focus({ preventScroll: true });
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
    };
  }, [open, lenis]);

  // If the scene is slow (or fails), let people in anyway after 8 seconds.
  useEffect(() => {
    const id = setTimeout(() => setTimedOut(true), 8000);
    return () => clearTimeout(id);
  }, []);

  // Load the sounds while the greeting stands.
  useEffect(() => {
    if (!open) return;
    const s = createIntroSound();
    sound.current = s;
    return () => {
      s.close(); // does nothing if the ending already let the last sound ring out
      sound.current = null;
    };
  }, [open]);

  // Until then the greeting stands in the middle of the screen, where the logo isn't yet.
  useLayoutEffect(() => {
    const words = root.current?.querySelector<HTMLElement>("[data-words]");
    if (!open || stage === "playing" || !words) return;
    const centreWords = () => {
      words.style.translate = "0px";
      const r = words.getBoundingClientRect();
      words.style.translate = `${window.innerWidth / 2 - (r.left + r.width / 2)}px`;
    };
    centreWords();
    void document.fonts.ready.then(centreWords);
    window.addEventListener("resize", centreWords);
    return () => window.removeEventListener("resize", centreWords);
  }, [open, stage]);

  // The greeting stands for a moment, then the performance starts by itself.
  useEffect(() => {
    if (!open || stage !== "waiting") return;
    let cancelled = false;
    const greeting = new Promise((done) => setTimeout(done, 1100));
    void Promise.all([greeting, sound.current?.load()]).then(() => {
      if (cancelled) return;
      setHeld(sound.current?.isHeld() ?? false);
      setStage("playing");
    });
    return () => {
      cancelled = true;
    };
  }, [open, stage]);

  // If the browser is holding the sound back, the first click, tap or key lets it through.
  useEffect(() => {
    if (!open) return;
    const release = () =>
      void sound.current?.release().then(() => setHeld(sound.current?.isHeld() ?? false));
    const events = ["pointerup", "click", "keydown", "touchend"] as const;
    events.forEach((e) => window.addEventListener(e, release));
    return () => events.forEach((e) => window.removeEventListener(e, release));
  }, [open]);

  const toggleSound = () => {
    // A click on the icon while the browser holds the sound back asks for sound, not silence.
    if (pressedWhileHeld.current && !muted) {
      pressedWhileHeld.current = false;
      return;
    }
    sound.current?.setMuted(!muted);
    setMuted(!muted);
  };

  // The performance: walk in, eat the words, wave, roar.
  useLayoutEffect(() => {
    if (!open || stage !== "playing") return;
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const logo = el.querySelector<SVGSVGElement>("[data-logo]");
    if (!logo) return;
    const head = q("[data-head]")[0];
    const arm = q("[data-arm]")[0];
    const words = q("[data-words]")[0];
    const chars = q("[data-char]") as HTMLElement[];
    const rings = q("[data-ring]");

    const ctx = gsap.context(() => {
      // Start the logo just off the left edge of the screen.
      gsap.set(logo, { x: 0 });
      const offscreen = -(logo.getBoundingClientRect().right + 60);
      gsap.set(logo, { x: offscreen });

      const mouth = () => {
        const r = logo.getBoundingClientRect();
        return {
          x: r.left + (MOUTH.x / MARK.width) * r.width,
          y: r.top + (MOUTH.y / MARK.height) * r.height,
        };
      };
      const centre = (c: Element) => {
        const r = c.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      };
      // Letters nearest the mouth go first.
      const lefts = chars.map((c) => c.getBoundingClientRect().left);
      const minLeft = Math.min(...lefts);
      const span = Math.max(1, Math.max(...lefts) - minLeft);
      const order = (i: number) => ((lefts[i] - minLeft) / span) * 0.75;

      const play: IntroSound["play"] = (...args) => sound.current?.play(...args);
      const tl = gsap.timeline({ onComplete: () => setRoared(true) });
      timeline.current = tl;
      // Walk in from the left with heavy steps, while the words make room.
      tl.addLabel("walk", 0.1)
        .to(words, { translate: "0px", duration: 0.9, ease: "power2.inOut" }, "walk")
        .to(logo, { x: 0, duration: 1.1, ease: "power2.out" }, "walk")
        .call(() => play("step", { volume: 0.7 }), undefined, "walk+=0.26")
        .call(() => play("step", { volume: 0.85, rate: 0.94 }), undefined, "walk+=0.54")
        .call(() => play("step"), undefined, "walk+=0.82")
        .to(logo, { y: -9, duration: 0.14, yoyo: true, repeat: 5, ease: "sine.inOut" }, "walk")
        // Open wide.
        .to(head, { ...OPEN, svgOrigin: HINGE, duration: 0.35, ease: "back.out(1.6)" }, "+=0.15")
        // The words fly into the mouth, letter by letter.
        .addLabel("eat", "+=0.05")
        .to(
          chars,
          {
            x: (_: number, c: Element) => mouth().x - centre(c).x,
            y: (_: number, c: Element) => mouth().y - centre(c).y,
            scale: 0.15,
            rotation: () => gsap.utils.random(-50, 50),
            duration: 0.5,
            ease: "power2.in",
            stagger: (i: number) => order(i),
          },
          "eat",
        )
        .to(chars, { opacity: 0, duration: 0.1, stagger: (i: number) => order(i) }, "eat+=0.42");
      // A crunch per mouthful.
      for (let i = 0; i < 6; i++)
        tl.call(
          () => play("bite", { volume: 0.75, rate: gsap.utils.random(0.8, 1.2) }),
          undefined,
          `eat+=${0.44 + i * 0.15}`,
        );
      // Chomp.
      tl.to(head, { y: 0, rotation: 0, svgOrigin: HINGE, duration: 0.12, ease: "power4.in" })
        .call(() => play("snap"), undefined, "<0.07")
        .to(logo, { y: 7, duration: 0.07, yoyo: true, repeat: 1, ease: "power2.out" })
        // The words are gone, so step to the middle of the screen, then pause and wave.
        .to(
          logo,
          {
            x: () => {
              const r = logo.getBoundingClientRect();
              shift.current = window.innerWidth / 2 - (r.left + r.width / 2);
              return shift.current;
            },
            duration: 0.7,
            ease: "power2.inOut",
          },
          "+=0.25",
        )
        .to(logo, { y: -7, duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, "<")
        .call(() => play("step", { volume: 0.8 }), undefined, "<0.22")
        .call(() => play("step", { volume: 0.9, rate: 0.94 }), undefined, "<0.24")
        .to(
          arm,
          {
            rotation: -14,
            svgOrigin: ARM_ORIGIN,
            duration: 0.16,
            yoyo: true,
            repeat: 3,
            ease: "sine.inOut",
          },
          "+=0.15",
        )
        // Roar.
        .addLabel("roar", "+=0.35")
        .call(() => play("roar"), undefined, "roar+=0.04")
        .to(head, { ...ROAR, svgOrigin: HINGE, duration: 0.2, ease: "back.out(2)" }, "roar")
        .to(
          logo,
          {
            xPercent: "random(-3, 3)",
            yPercent: "random(-2, 2)",
            duration: 0.05,
            repeat: 37,
            yoyo: true,
            repeatRefresh: true,
            ease: "none",
          },
          "roar+=0.1",
        )
        .fromTo(
          rings,
          // Each wave stays hidden until its own turn in the roar: without immediateRender
          // false, GSAP would draw them all as soon as the intro loads.
          { scale: 0.5, opacity: 1, immediateRender: false },
          {
            scale: 7,
            opacity: 0,
            svgOrigin: `${ROAR_FROM.x} ${ROAR_FROM.y}`,
            duration: 0.9,
            ease: "power2.out",
            immediateRender: false,
            stagger: 0.32,
          },
          "roar+=0.12",
        )
        .set(logo, { xPercent: 0, yPercent: 0, y: 0 });
    }, el);

    return () => ctx.revert();
  }, [open, stage]);

  // After the roar (and once the scene is ready), the screen breaks.
  useEffect(() => {
    if (!open || !roared || !loaded || glass) return;
    const el = root.current;
    const logo = el?.querySelector("[data-logo]");
    if (!el || !logo) return;
    const r = logo.getBoundingClientRect();
    const impact: Point = [
      r.left + (ROAR_FROM.x / MARK.width) * r.width,
      r.top + (ROAR_FROM.y / MARK.height) * r.height,
    ];
    markEntered();
    sound.current?.play("shatter", { volume: 0.9 });
    sound.current?.close(2400);
    setGlass(breakGlass(el.clientWidth, el.clientHeight, impact, shift.current));
  }, [open, roared, loaded, glass]);

  // The shards: cracks flash in from the impact, then the pieces fall away.
  useLayoutEffect(() => {
    if (!glass) return;
    const el = root.current;
    if (!el) return;
    const finish = () => {
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      document.documentElement.setAttribute("data-entered", "1");
      setClosed(true);
    };
    const ctx = gsap.context(() => {
      gsap.set("[data-stage]", { visibility: "hidden" });
      const pieces = gsap.utils.toArray<HTMLElement>("[data-shard]");
      const cracks = gsap.utils.toArray<SVGElement>("[data-crack]");
      const diag = Math.hypot(glass.width, glass.height);
      const [ix, iy] = glass.impact;
      const tl = gsap.timeline({ onComplete: finish });
      glass.shards.forEach((s, i) => {
        const cx = s.points.reduce((t, p) => t + p[0], 0) / s.points.length;
        const cy = s.points.reduce((t, p) => t + p[1], 0) / s.points.length;
        const dx = cx - ix;
        const dy = cy - iy;
        const d = Math.hypot(dx, dy) || 1;
        const wave = (d / diag) * 0.35;
        tl.to(cracks[i], { opacity: 1, duration: 0.05 }, wave * 0.4).to(
          pieces[i],
          {
            x: (dx / d) * gsap.utils.random(60, 240),
            y: (dy / d) * gsap.utils.random(60, 240) + gsap.utils.random(320, 720),
            rotation: gsap.utils.random(-110, 110),
            opacity: 0,
            duration: gsap.utils.random(0.85, 1.35),
            ease: "power2.in",
          },
          0.3 + wave,
        );
      });
    }, el);
    return () => ctx.revert();
  }, [glass]);

  const skipIntro = () => {
    timeline.current?.kill();
    sound.current?.close();
    markEntered();
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    document.documentElement.setAttribute("data-entered", "1");
    setClosed(true);
  };

  if (!open) return null;

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
      data-gate
      tabIndex={-1}
      data-ground="jungle"
      className="fixed inset-0 z-[60] overflow-hidden"
    >
      <p id="gate-title" className="sr-only">
        Welcome to my portfolio. {site.fullName}, {site.role}.
      </p>
      <Stage live />

      {glass?.shards.map((s, i) => (
        <div
          key={i}
          data-shard
          className="absolute overflow-hidden"
          style={{
            left: s.left,
            top: s.top,
            width: s.width,
            height: s.height,
            clipPath: `polygon(${s.points.map(([x, y]) => `${x - s.left}px ${y - s.top}px`).join(",")})`,
          }}
        >
          <div
            className="absolute"
            style={{ left: -s.left, top: -s.top, width: glass.width, height: glass.height }}
          >
            <Stage roaring shift={glass.shift} />
          </div>
          <svg className="absolute inset-0 size-full overflow-visible" aria-hidden>
            <polygon
              data-crack
              points={s.points.map(([x, y]) => `${x - s.left},${y - s.top}`).join(" ")}
              fill="none"
              stroke="#111111"
              strokeWidth={3}
              strokeLinejoin="round"
              opacity={0}
            />
          </svg>
        </div>
      ))}

      {roared && !loaded && (
        <p
          className="blink absolute inset-x-0 bottom-[16dvh] text-center text-meta font-semibold text-white"
          aria-live="polite"
        >
          Loading
        </p>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={audible}
        aria-label="Sound"
        title={audible ? "Turn sound off" : "Turn sound on"}
        onPointerDown={() => (pressedWhileHeld.current = sound.current?.isHeld() ?? false)}
        onKeyDown={() => (pressedWhileHeld.current = sound.current?.isHeld() ?? false)}
        onClick={toggleSound}
        className="absolute top-4 right-4 z-20 grid size-12 place-items-center rounded-full bg-black text-lime transition-colors hover:bg-white hover:text-black sm:top-6 sm:right-6"
      >
        {audible ? (
          <Volume2 className="relative size-6" aria-hidden />
        ) : (
          <VolumeX className="relative size-6" aria-hidden />
        )}
      </button>
      {!glass && (
        <button
          type="button"
          onClick={skipIntro}
          className="absolute right-4 bottom-4 h-10 rounded-full px-4 text-meta font-semibold text-white transition-colors hover:bg-lime hover:text-black sm:right-6 sm:bottom-6"
        >
          Skip intro
        </button>
      )}
    </div>
  );
}
