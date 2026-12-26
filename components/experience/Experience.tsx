"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";

import { Gate } from "@/components/experience/Gate";
import { useReducedMotion, useWebGL } from "@/components/experience/hooks";
import type { ScreenProject } from "@/components/experience/scene/Screens";
import { Scenery } from "@/components/experience/Scenery";
import { ScrollDriver } from "@/components/experience/ScrollDriver";

const Scene = dynamic(() => import("@/components/experience/scene/Scene"), { ssr: false });

/** The 3D scene runs only with motion allowed and WebGL available. */
export function useExperienceEnabled() {
  const reduced = useReducedMotion();
  const webgl = useWebGL();
  return !reduced && webgl;
}

/**
 * The home page's moving parts: the scroll driver, the fixed 3D scene behind the chapters, and
 * the entry gate. Without WebGL or with reduced motion, the chapters show on their own ground
 * colours and the hero shows a still version of your portrait.
 */
export function Experience({ projects }: { projects: ScreenProject[] }) {
  const enabled = useExperienceEnabled();
  const reduced = useReducedMotion();

  // Tells the CSS that the scene is drawing behind the see-through chapters.
  useEffect(() => {
    if (!enabled) return;
    document.documentElement.dataset.xp = "on";
    return () => {
      delete document.documentElement.dataset.xp;
    };
  }, [enabled]);

  return (
    <>
      <ScrollDriver />
      {enabled && (
        <div className="fixed inset-0 z-0 h-dvh w-screen" aria-hidden>
          <Scenery />
          <Scene projects={projects} />
        </div>
      )}
      {/* The intro is plain HTML, so it plays even without WebGL; only reduced motion skips it. */}
      <Gate enabled={!reduced} waitForScene={enabled} />
    </>
  );
}
