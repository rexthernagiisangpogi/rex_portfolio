"use client";

import { useExperienceEnabled } from "@/components/experience/Experience";
import { site } from "@/data/site";

/**
 * Without the 3D scene (reduced motion or no WebGL), a still version of your portrait: the
 * photo in black and white, multiplied onto the lime so it prints like the logo.
 */
export function HeroFallback() {
  const enabled = useExperienceEnabled();
  if (enabled || !site.portrait) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-[30dvh] bottom-0 flex justify-center overflow-hidden sm:top-[32dvh]"
    >
      {/* A head-and-shoulders photo: the shoulders fade out lower down. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative, already sized */}
      <img
        src="/images/me/portrait-cutout.png"
        alt=""
        className="h-fit w-[min(70vw,24rem)] [mask-image:linear-gradient(to_bottom,black_62%,transparent)] mix-blend-multiply [filter:grayscale(1)_contrast(1.35)_brightness(1.05)]"
      />
    </div>
  );
}
