"use client";

import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useEffect, useRef, type ElementType, type ReactNode } from "react";

import { useReducedMotion } from "@/components/experience/hooks";
import { clamp01 } from "@/components/experience/state";

gsap.registerPlugin(SplitText);

type Mode =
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

      if (mode === "pinned") {
        tl.from(
          self.words,
          {
            yPercent: 115,
            opacity: 0,
            duration: 0.14,
            ease: "power3.out",
            // Shared out over the words, so a long paragraph is all there as soon as a short one.
            stagger: { amount: 0.12 },
          },
          0,
        );
        // Out: the words slide up behind their masks, in reading order.
        tl.to(
          self.words,
          { yPercent: -115, duration: 0.1, ease: "power2.in", stagger: { amount: 0.06 } },
          0.84,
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

    document.fonts.ready.then(() => {
      if (cancelled) return;
      split = SplitText.create(el, {
        type: "lines,words,chars",
        mask: "words",
        autoSplit: true,
        onSplit(self) {
          return build(self);
        },
      });

      gsap.ticker.add(update);
    });

    return () => {
      cancelled = true;
      gsap.ticker.remove(update);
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
