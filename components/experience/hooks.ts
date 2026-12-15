"use client";

import { useSyncExternalStore } from "react";

import { subscribe, xp } from "@/components/experience/state";

export function useChapterIndex() {
  return useSyncExternalStore(
    subscribe,
    () => xp.index,
    () => 0,
  );
}

export function useActiveWork() {
  return useSyncExternalStore(
    subscribe,
    () => xp.work,
    () => 0,
  );
}

export function useEntered() {
  return useSyncExternalStore(
    subscribe,
    () => xp.entered,
    () => false,
  );
}

export function useSceneReady() {
  return useSyncExternalStore(
    subscribe,
    () => xp.sceneReady,
    () => false,
  );
}

const noop = () => () => {};

/** True when the visitor asked their system for less motion. Server render assumes motion. */
export function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** WebGL is available. Checked once on the client. */
let webgl: boolean | null = null;
export function useWebGL() {
  return useSyncExternalStore(
    noop,
    () => {
      if (webgl === null) {
        try {
          const canvas = document.createElement("canvas");
          webgl = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
        } catch {
          webgl = false;
        }
      }
      return webgl;
    },
    () => true,
  );
}
