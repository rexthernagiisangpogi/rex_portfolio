/**
 * Shared state for the home page experience. The scroll driver writes it every frame; the 3D
 * scene reads it inside its render loop, and React components subscribe to the few values
 * that change rarely (the chapter number, the active project, whether the visitor has entered).
 */
type Listener = () => void;

export const xp = {
  /** Continuous chapter position: 2.5 means halfway through chapter 2. */
  c: 0,
  /** The chapter on screen, as a whole number. */
  index: 0,
  /**
   * Each chapter's pinned progress: 0 when its top reaches the top of the screen, 1 when its
   * last screenful starts. Chapters that aren't pinned use the same measure.
   */
  pins: [] as number[],
  /** Which project screen faces the camera in the Work chapter, and how many there are. */
  work: 0,
  workCount: 1,
  /** How far the ring of projects has turned: 0 is the first project, 1 the second … */
  workTurn: 0,
  /** The visitor has passed the gate (or there was none). */
  entered: false,
  /** performance.now() when they entered, for time-based intro animation in the scene. */
  enteredAt: 0,
  /** The 3D scene has loaded its textures. */
  sceneReady: false,
  /** Pointer position, -1..1 on both axes, for parallax. */
  pointer: { x: 0, y: 0 },
};

const listeners = new Set<Listener>();

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emit() {
  listeners.forEach((l) => l());
}

export function publishIndex(index: number) {
  if (index === xp.index) return;
  xp.index = index;
  emit();
}

export function publishWork(work: number) {
  if (work === xp.work) return;
  xp.work = work;
  emit();
}

export function markEntered() {
  if (xp.entered) return;
  xp.entered = true;
  xp.enteredAt = performance.now();
  emit();
}

export function markSceneReady() {
  if (xp.sceneReady) return;
  xp.sceneReady = true;
  emit();
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** 0 → 1 over [a, b], eased. */
export function smooth(v: number, a: number, b: number) {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/** A bump: rises over [a, b], holds to c, falls by d. */
export function bump(v: number, a: number, b: number, c: number, d: number) {
  return smooth(v, a, b) * (1 - smooth(v, c, d));
}

/** The part of the Work chapter before the first project and after the last one. */
const WORK_EDGE = 0.06;

/** Where each project sits in the Work chapter's pinned scroll, 0 to 1. */
export function workStops(count: number) {
  if (count < 2) return [0.5];
  return Array.from(
    { length: count },
    (_, i) => WORK_EDGE + (i / (count - 1)) * (1 - WORK_EDGE * 2),
  );
}

/** Which project faces the camera at `pin`. Each one stays put a while before the next turns in. */
export function workTurn(pin: number, count: number) {
  const at = clamp01((pin - WORK_EDGE) / (1 - WORK_EDGE * 2)) * (count - 1);
  const i = Math.floor(at);
  return i + smooth(at - i, 0.3, 0.7);
}
