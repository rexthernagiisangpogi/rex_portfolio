"use client";

import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useEffect, useRef, type ElementType, type ReactNode } from "react";

import { useReducedMotion } from "@/components/experience/hooks";
import { clamp01, subscribe, xp } from "@/components/experience/state";

gsap.registerPlugin(SplitText);

type Mode =
  /** The home title: rises in when the visitor enters, then shatters as they scroll on. */
  | "hero"
  /** Text in a pinned chapter: rises in at the start of the pin, slides out at the end. */
  | "pinned"
  /** Text in a normal section: rises in once as it scrolls into view. */
  | "reveal";

type Props = {
  as?: ElementType;
  mode: Mode;
  className?: string;
  id?: string;
  /** Hide from screen readers, when the full text is given another way. */
  hidden?: boolean;
  children: ReactNode;
};

const rand = gsap.utils.random;

/**
 * Animated text tied to scrolling. The text is plain HTML first, so it reads correctly
 * without JavaScript, for screen readers (SplitText adds aria-label) and with reduced motion,
 * where it is simply left alone.
 */
export function Kinetic({ as: Tag = "div", mode, className, id, hidden, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const section = el.closest<HTMLElement>("[data-chapter]");
    let cancelled = false;
    let split: SplitText | null = null;
    let scrollTl: gsap.core.Timeline | null = null;
    let intro: gsap.core.Tween | null = null;
    let unsubscribe = () => {};

    const progress = () => {
      const vh = window.innerHeight;
      if (mode === "reveal") {
        const r = el.getBoundingClientRect();
        return clamp01((vh * 0.92 - r.top) / (vh * 0.45));
      }
      if (!section) return 0;
      const r = section.getBoundingClientRect();
      return clamp01(-r.top / Math.max(r.height - vh, vh * 0.5));
    };

    const update = () => {
      scrollTl?.progress(progress());
    };

    const build = (self: SplitText) => {
      scrollTl?.kill();
      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      tl.to({}, { duration: 1 }, 0); // the timeline spans exactly 0 → 1 of the scroll

      if (mode === "hero") {
        // Shatter: every letter flies off in its own direction, in random order.
        // Elements marked data-kinetic-extra (your logo, standing in for the R) go with them.
        tl.to(
          [...self.chars, ...el.querySelectorAll("[data-kinetic-extra]")],
          {
            x: () => rand(-260, 260),
            y: () => rand(-180, 180),
            rotation: () => rand(-50, 50),
            opacity: 0,
            duration: 0.35,
            ease: "power2.in",
            stagger: { each: 0.012, from: "random" },
          },
          0.3,
        );
      } else if (mode === "pinned") {
        tl.from(
          self.words,
          {
            yPercent: 115,
            opacity: 0,
            duration: 0.22,
            ease: "power3.out",
            stagger: 0.018,
          },
          0,
        );
        // Out: the words slide up behind their masks, in reading order.
        tl.to(
          self.words,
          { yPercent: -115, duration: 0.18, ease: "power2.in", stagger: 0.012 },
          0.78,
        );
      } else {
        tl.from(
          self.words,
          {
            yPercent: 110,
            opacity: 0,
            duration: 0.6,
            ease: "power3.out",
            stagger: 0.03,
          },
          0,
        );
      }
      scrollTl = tl;
      update();
      return tl;
    };

    const playIntro = (self: SplitText) => {
      intro?.kill();
      intro = gsap.fromTo(
        self.lines,
        { yPercent: 110 },
        { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.12, delay: 0.35 },
      );
    };

    document.fonts.ready.then(() => {
      if (cancelled) return;
      split = SplitText.create(el, {
        type: mode === "hero" ? "lines,chars" : "lines,words,chars",
        mask: mode === "hero" ? "lines" : "words",
        autoSplit: true,
        onSplit(self) {
          if (mode === "hero") {
            if (xp.entered) gsap.set(self.lines, { yPercent: 0 });
            else gsap.set(self.lines, { yPercent: 110 });
          }
          return build(self);
        },
      });

      if (mode === "hero" && split) {
        const s = split;
        if (!xp.entered) {
          unsubscribe = subscribe(() => {
            if (xp.entered && !intro) playIntro(s);
          });
        }
      }
      gsap.ticker.add(update);
    });

    return () => {
      cancelled = true;
      unsubscribe();
      gsap.ticker.remove(update);
      intro?.kill();
      scrollTl?.kill();
      split?.revert();
    };
  }, [mode, reduced]);

  return (
    <Tag ref={ref} id={id} className={className} aria-hidden={hidden || undefined}>
      {children}
    </Tag>
  );
}
