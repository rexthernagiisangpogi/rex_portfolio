"use client";

import { useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { PORTRAIT_CONTACT, PORTRAIT_HOME, sinceEnter } from "@/components/experience/scene/path";
import { bump, smooth, xp } from "@/components/experience/state";

type Photo = {
  src: string;
  /** Height in world units. */
  height: number;
  /** Where your eyes are, as a share of the height from the top. */
  eyes: number;
};

/** Waist up, for the top of the page. Its bottom edge stays below the screen. */
const HOME: Photo = { src: "/images/me/portrait.webp", height: 5.6, eyes: 0.148 };
/** Head to toe, beside the contact form. */
const CONTACT: Photo = { src: "/images/me/portrait-full.webp", height: 3.75, eyes: 0.082 };

function useCutout({ src, height }: Photo) {
  const source = useTexture(src);
  const gl = useThree((state) => state.gl);
  return useMemo(() => {
    const map = source.clone();
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = gl.capabilities.getMaxAnisotropy();
    map.needsUpdate = true;
    const image = map.image as HTMLImageElement;
    const material = new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    });
    return { material, width: (height * image.width) / image.height };
  }, [source, gl, height]);
}

/** Smoothly turns the group a little toward the pointer, so you feel present, not pasted on. */
function turn(g: THREE.Group, rest: number) {
  g.rotation.y += (xp.pointer.x * 0.12 + rest - g.rotation.y) * 0.05;
  g.rotation.x += (xp.pointer.y * 0.04 - g.rotation.x) * 0.05;
}

/** Your photo behind your name. It rises in on entering and sinks away before the T-Rex. */
function HomePortrait() {
  const { material, width } = useCutout(HOME);
  const narrow = useThree((state) => state.size.width < 700);
  const group = useRef<THREE.Group>(null);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const c = xp.c;
    const t = sinceEnter();
    const rise = xp.entered ? 1 - Math.pow(1 - Math.min(1, Math.max(0, t - 0.1) / 1.5), 4) : 0;
    const leave = smooth(c, 2.15, 2.85);
    // On phones you stand behind the text, so fade back while the intro and proof read.
    const dim = narrow ? 1 - 0.88 * bump(c, 0.75, 1.15, 2.55, 2.85) : 1;
    material.opacity = dim * (1 - smooth(c, 2.5, 2.85)) * Math.min(1, rise * 2);
    g.visible = material.opacity > 0.002;
    g.position.set(
      PORTRAIT_HOME[0],
      PORTRAIT_HOME[1] + (narrow ? 1.05 : 0) - (1 - rise) * 2.2 - leave * 3.5,
      PORTRAIT_HOME[2],
    );
    g.scale.setScalar(narrow ? 0.86 : 1);
    turn(g, 0);
  });

  return (
    <group ref={group} visible={false}>
      <mesh material={material} position={[0, -(0.5 - HOME.eyes) * HOME.height, 0]}>
        <planeGeometry args={[width, HOME.height]} />
      </mesh>
    </group>
  );
}

/** You again, full length, beside the contact form (hidden on phones: there's no room). */
function ContactPortrait() {
  const { material, width } = useCutout(CONTACT);
  const narrow = useThree((state) => state.size.width < 700);
  const group = useRef<THREE.Group>(null);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const come = smooth(xp.c, 9.3, 10.0);
    material.opacity = narrow ? 0 : smooth(xp.c, 9.2, 9.7);
    g.visible = material.opacity > 0.002;
    g.position.set(PORTRAIT_CONTACT[0], PORTRAIT_CONTACT[1] - (1 - come) * 2, PORTRAIT_CONTACT[2]);
    turn(g, 0.08);
  });

  return (
    <group ref={group} visible={false}>
      <mesh material={material} position={[0, -(0.5 - CONTACT.eyes) * CONTACT.height, 0]}>
        <planeGeometry args={[width, CONTACT.height]} />
      </mesh>
    </group>
  );
}

/** Your photo, cut out from its background, standing in the 3D scene. */
export function Portrait() {
  return (
    <>
      <HomePortrait />
      <ContactPortrait />
    </>
  );
}

useTexture.preload(HOME.src);
useTexture.preload(CONTACT.src);
