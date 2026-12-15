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
