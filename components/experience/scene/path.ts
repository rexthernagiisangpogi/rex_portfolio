import { smooth, xp } from "@/components/experience/state";

type Vec3 = [number, number, number];
type Key = { c: number; pos: Vec3; look: Vec3; follow?: boolean };

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

// ---------- The walking T-Rex (portal chapter) ----------

const WALK_START = 2.95; // the chapter position where it starts walking, below the screen
const WALK_END = 3.97;
const WALK_FROM = 12; // its hips' z when it starts
const WALK_SPEED = 70; // world units per chapter
/** Ground covered by one full stride (a left and a right step). */
export const STRIDE = 5;

/** Where the T-Rex's hips are along z (it walks toward -z, where the works are). */
export function trexZ(c: number) {
  return WALK_FROM - WALK_SPEED * (Math.min(Math.max(c, WALK_START), WALK_END) - WALK_START);
}

/** How many strides it has taken: the walk cycle follows the ground covered, so feet don't slide. */
export function trexPhase(c: number) {
  return (WALK_FROM - trexZ(c)) / STRIDE;
}

const HOLD = -5.5; // the camera waits here, watching from above, while the T-Rex walks in

/**
 * The camera in the portal chapter: high above the T-Rex at first (it walks up the screen
 * from the bottom), then swinging down behind it as it heads for the works. On narrow
 * screens (`narrow` < 1) it stands further back, so the whole animal fits.
 */
function follow(c: number, narrow = 1): { pos: Vec3; look: Vec3 } {
  const z = trexZ(c);
  // Soft min: the camera holds still until the T-Rex reaches the middle, then keeps pace.
  const k = 1.5;
  const anchor = HOLD - k * Math.log1p(Math.exp((HOLD - z) / k));
  const t = smooth(c, 3.2, 3.55);
  const look: Vec3 = [lerp(0.4, 0.4, t), lerp(2.6, 3.4, t), anchor + lerp(-0.8, -7, t)];
  const from: Vec3 = [lerp(7, 4.2, t), lerp(17, 7.5, t), anchor + lerp(8, 14.5, t)];
  const back = 1 + (1 - narrow) * 1.25;
  return { pos: from.map((v, i) => look[i] + (v - look[i]) * back) as Vec3, look };
}
const FOLLOW_FROM = 3.0;
const FOLLOW_TO = 3.85;

/**
 * The camera's route through the home page. `c` is the chapter position (see xp.c):
 * 0 home, 1 intro, 2 proof, 3 portal (the T-Rex), 4 work, 5 about … 10 contact. Between keys
 * the camera eases from one to the next; through the portal it follows the T-Rex (see
 * `follow`). x values are scaled down on narrow screens (see `sample`).
 */
const KEYS: Key[] = [
  { c: 0.0, pos: [0, 0, 6.2], look: [0, 0, 0] },
  { c: 0.8, pos: [0.35, 0.15, 5.3], look: [0, 0.05, 0] },
  // The camera holds still while there is something to read.
  { c: 1.15, pos: [-2.4, 0.1, 6.3], look: [-2.4, 0, 0] }, // intro: you on the right
  { c: 1.6, pos: [-2.4, 0.1, 6.6], look: [-2.4, 0, 0] },
  { c: 2.15, pos: [2.2, 0.9, 9.4], look: [2.2, 0.2, 0] }, // proof: pulled back, you on the left
  { c: 2.6, pos: [2.2, 1.1, 9.8], look: [2.2, 0.2, 0] },
  { c: FOLLOW_FROM, ...follow(FOLLOW_FROM), follow: true }, // portal: high above, the T-Rex walks in
  { c: FOLLOW_TO, ...follow(FOLLOW_TO), follow: true }, // behind it, as it bursts into dots
  { c: 3.95, pos: [0, 0.2, -76], look: [0, -0.4, -100] }, // through the dots to the dig site
  { c: 4.1, pos: [0, 0, -80], look: [0, 0, -100] }, // the screens
  { c: 5.0, pos: [0, 0, -80], look: [0, 0, -100] },
  { c: 6.2, pos: [0.6, 0.7, -86], look: [0, 0, -112] },
  { c: 8.0, pos: [-0.7, 0.2, -93], look: [0, 0, -120] },
  { c: 9.4, pos: [0, 0, -97], look: [0, 0, -122] },
  { c: 10.2, pos: [3.4, 0, -100], look: [3.4, 0, -112] }, // contact: you again, on the left
  { c: 11.0, pos: [3.4, -0.3, -99], look: [3.4, -0.1, -112] },
];

/** Camera position and target for chapter position c. */
export function sample(c: number, narrow: number) {
  if (c > FOLLOW_FROM && c < FOLLOW_TO) {
    const f = follow(c, narrow);
    f.pos[0] *= narrow;
    f.look[0] *= narrow;
    return f;
  }
  let i = 0;
  while (i < KEYS.length - 2 && c > KEYS[i + 1].c) i++;
  const at = (k: Key) => (k.follow ? { ...k, ...follow(k.c, narrow) } : k);
  const a = at(KEYS[i]);
  const b = at(KEYS[i + 1]);
  const t = smooth(c, a.c, b.c);
  const pos = a.pos.map((v, k) => lerp(v, b.pos[k], t)) as Vec3;
  const look = a.look.map((v, k) => lerp(v, b.look[k], t)) as Vec3;
  pos[0] *= narrow;
  look[0] *= narrow;
  return { pos, look };
}

/** Where your portrait stands: at the start, and again for the contact chapter. */
// These are where your eyes are; the rest of you hangs below. On phones the home position is
// raised (see Portrait), because your name is smaller there.
export const PORTRAIT_HOME: Vec3 = [0, -0.62, 0]; // your head just under your name
export const PORTRAIT_CONTACT: Vec3 = [0.9, 1.4, -106];

/** Seconds since the visitor entered. */
export function sinceEnter() {
  return xp.entered ? (performance.now() - xp.enteredAt) / 1000 : 0;
}

/**
 * Behind the T-Rex, the camera shakes with each heavy footfall: a quick drop as a foot lands,
 * then a slow rise. 0 elsewhere.
 */
export function stepBob(c: number) {
  const near = smooth(c, 3.3, 3.55) * (1 - smooth(c, 3.72, 3.85));
  // Two footfalls per stride; a foot lands as each step begins.
  const phase = (trexPhase(c) * 2) % 1;
  const drop = phase < 0.12 ? phase / 0.12 : 1 - (phase - 0.12) / 0.88;
  return -drop * drop * 0.14 * near;
}
