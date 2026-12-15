"use client";

import { useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { PORTRAIT_CONTACT, PORTRAIT_HOME, sinceEnter } from "@/components/experience/scene/path";
import { seeded } from "@/components/experience/scene/random";
import { bump, smooth, xp } from "@/components/experience/state";

const SRC = "/images/me/portrait-cutout.png";
// The photo is a head-and-shoulders close-up. Below the fade (shares of the height, from the
// bottom) the dots shrink away to nothing, so your shoulders dissolve into the lime.
const HEIGHT = 3.1; // world units
const FACE = 0.4; // where your eyes are, as a share of the height from the top
type Fade = { from: number; to: number };
const FADE_WIDE: Fade = { from: 0.27, to: 0 };
const FADE_NARROW: Fade = { from: 0.32, to: 0.02 };

const INK = new THREE.Color("#111111");

/**
 * A halftone print of your photo: one dot per grid cell, bigger where the photo is darker,
 * black on the lime ground. aAssemble 0 scatters the dots into a slow swirling cloud; 1 puts
 * each dot in its cell.
 */
const vertex = /* glsl */ `
  uniform float uAssemble;
  uniform float uTime;
  uniform float uPitch; // a dot's full size in pixels at distance 1
  attribute vec3 aScatter;
  attribute vec3 aData; // dot size (share of a cell), random, delay
  varying float vAlpha;
  varying float vSize;

  void main() {
    float a = clamp((uAssemble - aData.z) / 0.6, 0.0, 1.0);
    a = a * a * (3.0 - 2.0 * a);
    float ang = uTime * 0.06 * (0.4 + aData.y);
    mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
    vec3 cloud = aScatter;
    cloud.xz = rot * cloud.xz;
    vec3 p = mix(cloud, position, a);
    p += (1.0 - a) * 0.12 * vec3(sin(uTime * 1.3 + aData.y * 40.0), cos(uTime * 1.1 + aData.y * 30.0), 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    // Scattered dots are small and even; in place they take their halftone size.
    float size = mix(0.35, aData.x, a);
    gl_PointSize = max(uPitch * size / -mv.z, 1.0);
    vSize = gl_PointSize;
    vAlpha = 0.4 + 0.6 * a;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vSize;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float edge = 0.5 - 1.2 / vSize; // about one pixel of anti-aliasing
    float a = 1.0 - smoothstep(edge, 0.5, d);
    if (a <= 0.0) discard;
    gl_FragColor = vec4(uColor, a * vAlpha * uOpacity);
  }
`;

/** Sample the cut-out photo on a grid into halftone dots. Returns the dots and the cell size. */
function buildDots(image: HTMLImageElement, width: number, step: number, fade: Fade) {
  // Read a copy shrunk to two pixels per cell, so each dot takes the average tone of its cell
  // rather than a single pixel.
  const k = 2 / step;
  const w = Math.ceil(image.width * k);
  const h = Math.ceil(image.height * k);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const random = seeded(42);
  const target: number[] = [];
  const scatter: number[] = [];
  const meta: number[] = [];
  for (let y = step / 2; y < image.height; y += step) {
    for (let x = (y / step) % 2 < 1 ? step / 2 : step; x < image.width; x += step) {
      const i = (Math.min(h - 1, Math.floor(y * k)) * w + Math.min(w - 1, Math.floor(x * k))) * 4;
      if (data[i + 3] < 140) continue;
      // Darker pixels make bigger dots. The curve lifts skin tones and deepens shadows.
      const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
      const tone = Math.min(1, Math.max(0, (lum - 0.1) / 0.72));
      const dark = 1 - tone * tone * (3 - 2 * tone);
      // Below the fade the dots shrink away, like a halftone gradient.
      const up = 1 - y / image.height;
      const keep = Math.min(1, Math.max(0, (up - fade.to) / (fade.from - fade.to)));
      const size = 1.28 * Math.sqrt(dark) * keep;
      if (size < 0.12) continue;
      const px = (x / image.width - 0.5) * width;
      const py = (0.5 - y / image.height) * HEIGHT;
      target.push(px, py, 0);
      // Scatter into a loose shell around the scene.
      const r = 5 + random() * 7;
      const th = random() * Math.PI * 2;
      const ph = Math.acos(2 * random() - 1);
      scatter.push(
        r * Math.sin(ph) * Math.cos(th),
        r * Math.cos(ph) * 0.6,
        r * Math.sin(ph) * Math.sin(th),
      );
      meta.push(size, random(), (1 - y / image.height) * 0.25 + random() * 0.15);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(target, 3));
  geo.setAttribute("aScatter", new THREE.Float32BufferAttribute(scatter, 3));
  geo.setAttribute("aData", new THREE.Float32BufferAttribute(meta, 3));
  return { geometry: geo, cell: (step / image.height) * HEIGHT };
}

export function Portrait() {
  const texture = useTexture(SRC);
  const { size, gl, camera } = useThree();
  const group = useRef<THREE.Group>(null);
  const narrow = size.width < 700;

  const image = texture.image as HTMLImageElement;
  const width = (HEIGHT * image.width) / image.height;
  const fade = narrow ? FADE_NARROW : FADE_WIDE;

  const dots = useMemo(
    () => buildDots(image, width, narrow ? 10 : 8, fade),
    [image, width, narrow, fade],
  );
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uAssemble: { value: 0 },
          uTime: { value: 0 },
          uPitch: { value: 1 },
          uOpacity: { value: 1 },
          uColor: { value: INK },
        },
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );

  useFrame((state) => {
    if (!dots) return;
    const c = xp.c;
    const t = sinceEnter();
    const contact = c > 6;

    // Intro, once the visitor enters: the dots fly in and settle into your face.
    const intro = xp.entered ? smooth(t, 0.1, 2.4) : 0;
    // Scrolling: scatter back into a cloud before the T-Rex, settle again for contact.
    const keep = contact ? smooth(c, 9.3, 10.05) : 1 - smooth(c, 2.0, 2.85);
    // On phones you stand behind the text, so fade back while the intro and proof read. The
    // contact chapter has no room beside the form there, so you stay hidden.
    const dim = narrow ? (contact ? 0 : 1 - 0.88 * bump(c, 0.75, 1.15, 2.55, 2.85)) : 1;

    const u = material.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uAssemble.value = intro * keep;
    u.uOpacity.value = dim * (contact ? smooth(c, 9.1, 9.6) : 1);
    // A dot's size in pixels: the cell size, projected (focal length in device pixels).
    const fov = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
    const focal = (size.height * gl.getPixelRatio()) / 2 / Math.tan(fov / 2);
    const scale = narrow ? 0.8 : 1;
    u.uPitch.value = dots.cell * scale * focal;

    const g = group.current;
    if (g) {
      const home = contact ? PORTRAIT_CONTACT : PORTRAIT_HOME;
      g.position.set(home[0], home[1] + (!contact && narrow ? 1.05 : 0), home[2]);
      g.scale.setScalar(scale);
      // A gentle turn toward the pointer, so you feel present rather than pasted on.
      g.rotation.y += (xp.pointer.x * 0.16 + (contact ? 0.3 : 0) - g.rotation.y) * 0.05;
      g.rotation.x += (xp.pointer.y * 0.07 - g.rotation.x) * 0.05;
    }
  });

  // The group turns around your face, so the dots hang below it.
  return (
    <group ref={group}>
      <group position={[0, -(0.5 - FACE) * HEIGHT, 0]}>
        {dots && <points geometry={dots.geometry} material={material} />}
      </group>
    </group>
  );
}

useTexture.preload(SRC);
