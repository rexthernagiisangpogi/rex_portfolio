"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { STRIDE, trexPhase, trexZ } from "@/components/experience/scene/path";
import { seeded } from "@/components/experience/scene/random";
import { smooth, xp } from "@/components/experience/state";

/**
 * The portal chapter's T-Rex: a halftone print in 3D, like your portrait. Its body is lofted
 * from cross-sections, covered in evenly spaced dots, and rigged with a small skeleton that
 * walks. Dots are bigger where light falls on it, so the form reads in lime on black. At the
 * works it bursts into a drifting cloud.
 */

type V3 = [number, number, number];
/** A cross-section: centre x, y, z, then radius sideways and radius "up". */
type Ring = [number, number, number, number, number];
/** Which bones move a dot: first bone, second bone, the second's weight. */
type Skin = [number, number, number];
type Part = {
  rings: Ring[];
  /** The direction a cross-section's "up" radius points. Must not run along the part. */
  up: V3;
  skin: (t: number, p: THREE.Vector3) => Skin;
  /** Parts this one's dots are hidden inside, so overlapping parts join into one skin. */
  hideIn?: string[];
};

const SPACING = 0.095; // between dots, in world units
const LIME = new THREE.Color("#d8f15a");
const LIGHT = new THREE.Vector3(-0.4, 1, 0.25).normalize();

// ---------- The skeleton ----------

type Bone = { parent: number; pivot: V3 };
const B = {
  root: 0,
  tail: [1, 2, 3, 4],
  neck: 5,
  head: 6,
  jaw: 7,
  leg: [
    [8, 9, 10, 11], // left: thigh, shin, foot, toes
    [12, 13, 14, 15], // right
  ],
  arm: [16, 17],
};

function legBones(s: 1 | -1, first: number): Bone[] {
  return [
    { parent: B.root, pivot: [0.9 * s, 3.45, 0.25] }, // hip joint
    { parent: first, pivot: [1.0 * s, 2.05, -0.5] }, // knee
    { parent: first + 1, pivot: [0.88 * s, 0.88, 0.42] }, // ankle
    { parent: first + 2, pivot: [0.86 * s, 0.13, -0.05] }, // ball of the foot
  ];
}

const BONES: Bone[] = [
  { parent: -1, pivot: [0, 3.7, 0.2] }, // hips
  { parent: 0, pivot: [0, 3.45, 1.7] },
  { parent: 1, pivot: [0, 3.15, 3.4] },
  { parent: 2, pivot: [0, 2.85, 5.0] },
  { parent: 3, pivot: [0, 2.55, 6.5] },
  { parent: 0, pivot: [0, 4.0, -3.3] }, // neck
  { parent: 5, pivot: [0, 5.05, -4.55] }, // head
  { parent: 6, pivot: [0, 4.95, -4.8] }, // jaw hinge
  ...legBones(-1, 8),
  ...legBones(1, 12),
  { parent: 0, pivot: [-0.62, 3.6, -2.8] }, // arms
  { parent: 0, pivot: [0.62, 3.6, -2.8] },
];

// ---------- The body ----------

/** Along the spine, the bones in order and where (z) each takes over. */
const SPINE: [number, number][] = [
  [B.head, -4.7],
  [B.neck, -3.7],
  [B.root, -2.7],
  [B.root, 0.9],
  [B.tail[0], 1.9],
  [B.tail[1], 3.5],
  [B.tail[2], 5.0],
  [B.tail[3], 6.5],
];

function spineSkin(_: number, p: THREE.Vector3): Skin {
  const z = p.z;
  if (z <= SPINE[0][1]) return [SPINE[0][0], SPINE[0][0], 0];
  for (let i = 0; i < SPINE.length - 1; i++) {
    const [a, za] = SPINE[i];
    const [b, zb] = SPINE[i + 1];
    if (z <= zb) return [a, b, smooth(z, za, zb)];
  }
  const last = SPINE[SPINE.length - 1][0];
  return [last, last, 0];
}

/** A limb part: its own bone, blending into the parent near the joint it hangs from. */
const limb =
  (bone: number, parent: number, blend = 0.5): Part["skin"] =>
  (t) => [bone, parent, blend * (1 - smooth(t, 0, 0.3))];

const mirror = (rings: Ring[], s: number): Ring[] =>
  rings.map(([x, y, z, a, b]) => [x * s, y, z, a, b]);

function legParts(s: 1 | -1): Record<string, Part> {
  const [thigh, shin, foot, toes] = B.leg[s < 0 ? 0 : 1];
  const side = s < 0 ? "L" : "R";
  const forward: V3 = [0, 0, -1];
  const up: V3 = [0, 1, 0];
  const toe = (rings: Ring[]): Part => ({
    rings: mirror(rings, s),
    up,
    skin: limb(toes, foot),
    hideIn: [`foot${side}`],
  });
  return {
    [`thigh${side}`]: {
      // The drumstick: deep front to back, thick where it meets the body.
      rings: mirror(
        [
          [0.8, 4.05, 0.5, 0.55, 0.8],
          [1.14, 3.3, 0.12, 0.64, 0.86],
          [1.12, 2.55, -0.25, 0.47, 0.57],
          [1.0, 2.02, -0.5, 0.29, 0.34],
        ],
        s,
      ),
      up: forward,
      skin: limb(thigh, B.root, 0.6),
      hideIn: ["body"],
    },
    [`shin${side}`]: {
      rings: mirror(
        [
          [1.0, 2.12, -0.48, 0.3, 0.34],
          [0.95, 1.5, -0.05, 0.23, 0.28],
          [0.88, 0.88, 0.42, 0.17, 0.19],
        ],
        s,
      ),
      up: forward,
      skin: limb(shin, thigh),
      hideIn: [`thigh${side}`],
    },
    [`foot${side}`]: {
      rings: mirror(
        [
          [0.88, 0.92, 0.42, 0.16, 0.17],
          [0.87, 0.5, 0.2, 0.15, 0.15],
          [0.86, 0.14, -0.05, 0.14, 0.13],
        ],
        s,
      ),
      up: forward,
      skin: limb(foot, shin),
      hideIn: [`shin${side}`],
    },
    [`toeMid${side}`]: toe([
      [0.86, 0.12, -0.02, 0.11, 0.09],
      [0.86, 0.08, -0.6, 0.08, 0.07],
      [0.86, 0.04, -1.05, 0.02, 0.02],
    ]),
    [`toeIn${side}`]: toe([
      [0.8, 0.12, -0.02, 0.09, 0.08],
      [0.64, 0.07, -0.48, 0.07, 0.06],
      [0.54, 0.04, -0.82, 0.02, 0.02],
    ]),
    [`toeOut${side}`]: toe([
      [0.92, 0.12, -0.02, 0.09, 0.08],
      [1.08, 0.07, -0.48, 0.07, 0.06],
      [1.18, 0.04, -0.82, 0.02, 0.02],
    ]),
    [`arm${side}`]: {
      rings: mirror(
        [
          [0.55, 3.65, -2.75, 0.15, 0.15],
          [0.84, 3.22, -3.02, 0.1, 0.1],
          [0.82, 3.06, -3.42, 0.07, 0.07],
          [0.8, 3.1, -3.66, 0.02, 0.02],
        ],
        s,
      ),
      up: [0, 1, 0],
      skin: limb(B.arm[s < 0 ? 0 : 1], B.root, 0.3),
      hideIn: ["body"],
    },
  };
}

const PARTS: Record<string, Part> = {
  body: {
    // Tail tip to the back of the head: tail, hips, deep belly, chest, S-curved neck.
    rings: [
      [0, 2.35, 8.2, 0.02, 0.02],
      [0, 2.65, 7.0, 0.14, 0.18],
      [0, 2.95, 5.4, 0.3, 0.38],
      [0, 3.25, 3.6, 0.5, 0.62],
      [0, 3.55, 1.8, 0.78, 0.92],
      [0, 3.72, 0.2, 0.98, 1.1],
      [0, 3.55, -1.3, 1.1, 1.35],
      [0, 3.7, -2.6, 0.92, 1.12],
      [0, 4.2, -3.6, 0.6, 0.78],
      [0, 4.85, -4.25, 0.48, 0.6],
      [0, 5.2, -4.75, 0.46, 0.56],
    ],
    up: [0, 1, 0],
    skin: spineSkin,
    hideIn: ["skull", "jaw", "thighL", "thighR"],
  },
  skull: {
    // Broad at the back, where the jaw muscles are, narrowing to a deep snout.
    rings: [
      [0, 5.25, -4.15, 0.06, 0.08],
      [0, 5.34, -4.42, 0.52, 0.62],
      [0, 5.4, -4.95, 0.76, 0.8],
      [0, 5.32, -5.5, 0.68, 0.72],
      [0, 5.2, -6.15, 0.52, 0.6],
      [0, 5.1, -6.85, 0.43, 0.5],
      [0, 5.02, -7.35, 0.33, 0.4],
      [0, 4.98, -7.62, 0.06, 0.07],
    ],
    up: [0, 1, 0],
    skin: () => [B.head, B.head, 0],
    hideIn: ["jaw"],
  },
  jaw: {
    rings: [
      [0, 4.9, -4.6, 0.08, 0.06],
      [0, 4.8, -4.85, 0.66, 0.46],
      [0, 4.7, -5.6, 0.55, 0.38],
      [0, 4.64, -6.4, 0.42, 0.3],
      [0, 4.64, -7.05, 0.31, 0.22],
      [0, 4.7, -7.35, 0.04, 0.04],
    ],
    up: [0, 1, 0],
    skin: () => [B.jaw, B.jaw, 0],
    hideIn: ["skull", "body"],
  },
  ...legParts(-1),
  ...legParts(1),
};

/** The eyes are holes in the dots, like the eye in your logo. */
const EYES = [new THREE.Vector3(-0.55, 5.78, -5.2), new THREE.Vector3(0.55, 5.78, -5.2)];
const EYE_RADIUS = 0.15;

// ---------- Lofting ----------

/** Catmull-Rom through evenly spaced values (matches CatmullRomCurve3's parameter). */
function catmull(v: number[], t: number) {
  const x = Math.min(Math.max(t, 0), 1) * (v.length - 1);
  const i = Math.min(Math.floor(x), v.length - 2);
  const f = x - i;
  const p0 = v[Math.max(i - 1, 0)];
  const p1 = v[i];
  const p2 = v[i + 1];
  const p3 = v[Math.min(i + 2, v.length - 1)];
  return (
    0.5 *
    (2 * p1 +
      (p2 - p0) * f +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f +
      (3 * p1 - p0 - 3 * p2 + p3) * f * f * f)
  );
}

type Frame = {
  c: THREE.Vector3;
  T: THREE.Vector3;
  side: THREE.Vector3;
  up: THREE.Vector3;
  rx: number;
  ry: number;
};

function loft(part: Part) {
  const curve = new THREE.CatmullRomCurve3(
    part.rings.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );
  const rx = part.rings.map((r) => r[3]);
  const ry = part.rings.map((r) => r[4]);
  const upRef = new THREE.Vector3(...part.up);

  const frame = (t: number): Frame => {
    const c = curve.getPoint(t);
    const T = curve.getTangent(t);
    const side = new THREE.Vector3().crossVectors(T, upRef).normalize();
    const up = new THREE.Vector3().crossVectors(side, T).normalize();
    return {
      c,
      T,
      side,
      up,
      rx: Math.max(0.005, catmull(rx, t)),
      ry: Math.max(0.005, catmull(ry, t)),
    };
  };
  const at = (f: Frame, th: number) =>
    f.c
      .clone()
      .addScaledVector(f.side, f.rx * Math.cos(th))
      .addScaledVector(f.up, f.ry * Math.sin(th));

  // A table of frames along the part, for its length and for inside tests.
  const N = 240;
  const frames = Array.from({ length: N + 1 }, (_, i) => frame(i / N));
  const lengths = [0];
  for (let i = 1; i <= N; i++)
    lengths.push(lengths[i - 1] + frames[i].c.distanceTo(frames[i - 1].c));

  const tAt = (s: number) => {
    let i = 1;
    while (i < N && lengths[i] < s) i++;
    const f = (s - lengths[i - 1]) / Math.max(1e-6, lengths[i] - lengths[i - 1]);
    return (i - 1 + Math.min(1, Math.max(0, f))) / N;
  };

  const inside = (p: THREE.Vector3) => {
    const d = new THREE.Vector3();
    for (let i = 0; i <= N; i++) {
      const f = frames[i];
      d.subVectors(p, f.c);
      const seg = (lengths[Math.min(N, i + 1)] - lengths[Math.max(0, i - 1)]) * 0.5 + 0.01;
      if (Math.abs(d.dot(f.T)) > seg) continue;
      const x = d.dot(f.side) / f.rx;
      const y = d.dot(f.up) / f.ry;
      if (x * x + y * y < 0.9) return true;
    }
    return false;
  };

  return { frame, at, tAt, length: lengths[N], inside };
}

type Lofted = ReturnType<typeof loft>;

/** Cover every part in evenly spaced dots: rings along it, staggered like a halftone screen. */
function buildDots() {
  const lofts: Record<string, Lofted> = {};
  for (const [name, part] of Object.entries(PARTS)) lofts[name] = loft(part);

  const random = seeded(19);
  const pos: number[] = [];
  const normal: number[] = [];
  const bones: number[] = [];
  const weight: number[] = [];
  const scatter: number[] = [];
  const seed: number[] = [];
  const centre = new THREE.Vector3(0, 3.6, -0.5);

  for (const [name, part] of Object.entries(PARTS)) {
    const l = lofts[name];
    const rowGap = SPACING * 0.87;
    for (let k = 0, s = rowGap / 2; s < l.length; k++, s += rowGap) {
      const t = l.tAt(s);
      const f = l.frame(t);
      const ra = f.rx;
      const rb = f.ry;
      const around = Math.PI * (3 * (ra + rb) - Math.sqrt((3 * ra + rb) * (ra + 3 * rb)));
      const n = Math.max(3, Math.round(around / SPACING));
      const e = 0.5 / 240;
      const fa = l.frame(Math.max(0, t - e));
      const fb = l.frame(Math.min(1, t + e));
      for (let j = 0; j < n; j++) {
        const th = ((j + (k % 2) * 0.5) / n) * Math.PI * 2;
        const p = l.at(f, th);
        if (part.hideIn?.some((other) => lofts[other].inside(p))) continue;
        if (EYES.some((eye) => eye.distanceTo(p) < EYE_RADIUS)) continue;
        // The surface normal, from the slopes around and along.
        const dAround = f.side
          .clone()
          .multiplyScalar(-f.rx * Math.sin(th))
          .addScaledVector(f.up, f.ry * Math.cos(th));
        const dAlong = l.at(fb, th).sub(l.at(fa, th));
        const nrm = new THREE.Vector3().crossVectors(dAround, dAlong).normalize();
        if (nrm.dot(p.clone().sub(f.c)) < 0) nrm.negate();
        if (!Number.isFinite(nrm.x)) continue;

        const [a, b, w] = part.skin(t, p);
        pos.push(p.x, p.y, p.z);
        normal.push(nrm.x, nrm.y, nrm.z);
        bones.push(a, b);
        weight.push(w);
        // Burst outward from the body, in a loose cloud.
        const dir = p
          .clone()
          .sub(centre)
          .normalize()
          .add(new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5))
          .normalize()
          .multiplyScalar(3 + random() * 11);
        scatter.push(dir.x, dir.y * 0.7, dir.z);
        seed.push(random());
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aNormal", new THREE.Float32BufferAttribute(normal, 3));
  geo.setAttribute("aBones", new THREE.Float32BufferAttribute(bones, 2));
  geo.setAttribute("aWeight", new THREE.Float32BufferAttribute(weight, 1));
  geo.setAttribute("aScatter", new THREE.Float32BufferAttribute(scatter, 3));
  geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 3, 0), 30);
  return geo;
}

// ---------- Shaders ----------

const vertex = /* glsl */ `
  uniform mat4 uBones[${BONES.length}];
  uniform float uScatter;
  uniform float uTime;
  uniform float uPitch;
  uniform vec3 uLight;
  attribute vec3 aNormal;
  attribute vec2 aBones;
  attribute float aWeight;
  attribute vec3 aScatter;
  attribute float aSeed;
  varying float vAlpha;
  varying float vSize;

  void main() {
    mat4 m = uBones[int(aBones.x)] * (1.0 - aWeight) + uBones[int(aBones.y)] * aWeight;
    vec3 p = (m * vec4(position, 1.0)).xyz;
    vec3 n = normalize(mat3(modelMatrix) * mat3(m) * aNormal);

    // The burst: later for some dots than others, then a slow swirl.
    float s = clamp((uScatter - aSeed * 0.35) / 0.65, 0.0, 1.0);
    s = s * s * (3.0 - 2.0 * s);
    vec3 drift = vec3(sin(uTime * 1.3 + aSeed * 40.0), cos(uTime * 1.1 + aSeed * 30.0), sin(uTime * 0.9 + aSeed * 20.0));
    p += (aScatter + drift * 0.3) * s;

    vec4 world = modelMatrix * vec4(p, 1.0);
    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;

    // Halftone: dots grow where the light falls, and shrink to nothing as the surface turns
    // away from you, so the outline stays clean.
    float facing = dot(n, normalize(cameraPosition - world.xyz));
    float lit = max(dot(n, uLight), 0.0);
    float tone = 0.2 + 0.85 * pow(lit, 0.85);
    float size = tone * smoothstep(-0.05, 0.3, facing);
    size = mix(size, 0.35, s);
    gl_PointSize = uPitch * size / -mv.z;
    vSize = gl_PointSize;
    vAlpha = 1.0 - 0.55 * s;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vSize;

  void main() {
    if (vSize < 0.5) discard;
    float d = length(gl_PointCoord - 0.5);
    float edge = 0.5 - 1.2 / vSize;
    float a = 1.0 - smoothstep(edge, 0.5, d);
    if (a <= 0.0) discard;
    gl_FragColor = vec4(uColor, a * vAlpha * uOpacity);
  }
`;

// ---------- The walk ----------

const TAU = Math.PI * 2;
const LEG = 3.4; // hip to ground
const SWING = 0.36; // how far each thigh swings, in radians

/**
 * Poses the skeleton. `phase` counts strides; `walk` (0..1) is how much it's walking, so it
 * eases to a standstill when you stop scrolling. `time` drives breathing and the idle sway.
 */
function pose(joints: THREE.Object3D[], phase: number, walk: number, time: number) {
  const f = ((phase % 1) + 1) % 1;
  const legs = [f, (f + 0.5) % 1];
  let stanceHip = 0;

  legs.forEach((p, side) => {
    const [thigh, shin, foot, toes] = B.leg[side].map((i) => joints[i]);
    // Forward at p = 0 (the foot lands), back through the stance, forward again in the swing.
    const hip = SWING * Math.cos(TAU * p);
    const lift = p > 0.5 ? Math.sin(TAU * (p - 0.5)) : 0;
    if (p <= 0.5) stanceHip = hip;
    thigh.rotation.x = walk * (hip + 0.18 * lift);
    shin.rotation.x = walk * -0.7 * lift;
    foot.rotation.x = walk * 0.85 * lift;
    // The toes stay flat on the ground until the foot lifts, then curl.
    const above = thigh.rotation.x + shin.rotation.x + foot.rotation.x + joints[B.root].rotation.x;
    toes.rotation.x = -above * (1 - lift) + walk * 0.4 * lift;
  });

  const root = joints[B.root];
  const breath = Math.sin(time * 1.4);
  // The planted leg is shorter, measured straight down, when it's angled: the hips drop.
  root.position.set(
    BONES[0].pivot[0],
    BONES[0].pivot[1] - LEG * (1 - Math.cos(walk * stanceHip)) + breath * 0.03,
    BONES[0].pivot[2],
  );
  root.rotation.set(
    -0.03 + breath * 0.01,
    walk * 0.06 * Math.sin(TAU * f),
    walk * 0.05 * Math.sin(TAU * f),
  );

  // The tail swings opposite the hips, the wave running down to the tip.
  B.tail.forEach((i, k) => {
    joints[i].rotation.y =
      -walk * 0.09 * Math.sin(TAU * f - k * 0.7) +
      (1 - walk) * 0.05 * Math.sin(time * 0.7 - k * 0.6);
    joints[i].rotation.x = 0.015 * Math.sin(time * 0.9 - k * 0.5);
  });

  // The head stays steady while walking, and looks around when it stands still.
  joints[B.neck].rotation.y =
    -walk * 0.06 * Math.sin(TAU * f) + (1 - walk) * 0.22 * Math.sin(time * 0.45);
  joints[B.neck].rotation.x = walk * 0.04 * Math.sin(2 * TAU * f);
  joints[B.head].rotation.x = 0.04 * Math.sin(time * 0.6) - walk * 0.03 * Math.sin(2 * TAU * f);
  joints[B.jaw].rotation.x = 0.06 + 0.06 * Math.max(0, Math.sin(time * 0.8));

  B.arm.forEach((i, k) => {
    joints[i].rotation.x = 0.25 * Math.sin(TAU * f + k * Math.PI) * walk + 0.05 * breath;
  });
}

export function TRex() {
  const { size, gl, camera } = useThree();
  const group = useRef<THREE.Group>(null);
  const points = useRef<THREE.Points>(null);

  const geometry = useMemo(() => buildDots(), []);
  const rig = useMemo(() => {
    const joints = BONES.map(() => new THREE.Object3D());
    BONES.forEach((b, i) => {
      const j = joints[i];
      const parent = b.parent < 0 ? null : BONES[b.parent].pivot;
      j.position.set(
        b.pivot[0] - (parent?.[0] ?? 0),
        b.pivot[1] - (parent?.[1] ?? 0),
        b.pivot[2] - (parent?.[2] ?? 0),
      );
      if (b.parent >= 0) joints[b.parent].add(j);
    });
    const unbind = BONES.map((b) =>
      new THREE.Matrix4().makeTranslation(-b.pivot[0], -b.pivot[1], -b.pivot[2]),
    );
    return { joints, unbind };
  }, []);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uBones: { value: BONES.map(() => new THREE.Matrix4()) },
          uScatter: { value: 0 },
          uTime: { value: 0 },
          uPitch: { value: 1 },
          uOpacity: { value: 0 },
          uLight: { value: LIGHT },
          uColor: { value: LIME },
        },
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  const motion = useRef({ last: trexPhase(xp.c), walk: 0 });

  useFrame((state, delta) => {
    const c = xp.c;
    const visible = smooth(c, 2.85, 3.0) * (1 - smooth(c, 3.88, 3.97));
    if (points.current) points.current.visible = visible > 0.001;
    if (visible <= 0.001) return;

    // Walk while it's moving, ease to a stand when you stop scrolling.
    const phase = trexPhase(c);
    const m = motion.current;
    const speed = (Math.abs(phase - m.last) * STRIDE) / Math.max(delta, 1 / 240);
    m.last = phase;
    const target = Math.min(1, speed / 2.5);
    m.walk += (target - m.walk) * (1 - Math.exp(-delta * (target > m.walk ? 8 : 3)));

    const time = state.clock.elapsedTime;
    pose(rig.joints, phase, m.walk, time);
    rig.joints[B.root].updateMatrixWorld(true);
    const bones = material.uniforms.uBones.value as THREE.Matrix4[];
    rig.joints.forEach((j, i) => bones[i].multiplyMatrices(j.matrixWorld, rig.unbind[i]));

    const u = material.uniforms;
    u.uTime.value = time;
    u.uScatter.value = smooth(c, 3.7, 3.92);
    u.uOpacity.value = visible;
    const fov = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
    const focal = (size.height * gl.getPixelRatio()) / 2 / Math.tan(fov / 2);
    u.uPitch.value = SPACING * 1.05 * focal;

    group.current?.position.set(0, 0, trexZ(c));
  });

  return (
    <group ref={group}>
      <points ref={points} geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}
