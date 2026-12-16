"use client";

import { useExperienceEnabled } from "@/components/experience/Experience";
import { site } from "@/data/site";

/**
 * Without the 3D scene (reduced motion or no WebGL), your photo stands behind your name as a
 * plain image.
 */
export function HeroFallback() {
  const enabled = useExperienceEnabled();
  if (enabled || !site.portrait) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-[34dvh] bottom-0 flex justify-center overflow-hidden sm:top-[37dvh]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative, already sized */}
      <img src={site.portrait} alt="" className="h-fit w-[min(84vw,30rem)]" />
    </div>
  );
}
