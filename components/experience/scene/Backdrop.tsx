"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { seeded } from "@/components/experience/scene/random";
import { smooth, xp } from "@/components/experience/state";

const LIME = new THREE.Color("#d8f15a");

/** How visible the dark stretch is: the walking T-Rex and the dig site (portal and work chapters). */
export function darkness(c: number) {
  return smooth(c, 2.8, 3.02) * (1 - smooth(c, 9.0, 9.5));
}

/** Lime spores drifting in the dark stretch, twinkling slightly. */
export function Spores({ count }: { count: number }) {
  const points = useRef<THREE.Points>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uSize: { value: 38 },
          uOpacity: { value: 0 },
          uColor: { value: LIME },
        },
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uSize;
          attribute float aSeed;
          varying float vTwinkle;
          void main() {
            vec3 p = position;
            p.y += sin(uTime * 0.3 + aSeed * 40.0) * 0.25;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uSize * (0.3 + aSeed) / -mv.z;
            vTwinkle = 0.45 + 0.55 * sin(uTime * (0.6 + aSeed * 2.0) + aSeed * 50.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uOpacity;
          varying float vTwinkle;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            gl_FragColor = vec4(uColor, smoothstep(0.5, 0.1, d) * vTwinkle * uOpacity);
          }
        `,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );

  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const random = seeded(7);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (random() - 0.5) * 40;
      pos[i * 3 + 1] = (random() - 0.5) * 22;
      pos[i * 3 + 2] = 4 - random() * 100;
      seed[i] = random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);

  useFrame((state) => {
    const o = darkness(xp.c) * (1 - smooth(xp.c, 5.0, 5.4));
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uOpacity.value = o * 0.8;
    if (points.current) points.current.visible = o > 0.001;
  });

  return <points ref={points} geometry={geometry} material={material} />;
}

// ---------- The dig site ----------

const GRID_SIZE = 80;

/**
 * Under the works: the string grid archaeologists lay over a dig site, in lime, fading out
 * toward the edges. Every fifth line is stronger.
 */
export function DigGrid() {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uOpacity: { value: 0 }, uColor: { value: LIME } },
        vertexShader: /* glsl */ `
          varying vec2 vPos;
          void main() {
            vPos = (uv - 0.5) * ${GRID_SIZE.toFixed(1)};
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          uniform vec3 uColor;
          varying vec2 vPos;
          float lines(vec2 p, float cell, float width) {
            vec2 g = abs(fract(p / cell - 0.5) - 0.5) / fwidth(p / cell);
            return 1.0 - min(min(g.x, g.y) / width, 1.0);
          }
          void main() {
            float minor = lines(vPos, 1.6, 1.0);
            float major = lines(vPos, 8.0, 1.6);
            float fade = 1.0 - smoothstep(8.0, 30.0, length(vPos));
            float a = max(minor * 0.35, major) * fade * uOpacity;
            if (a < 0.01) discard;
            gl_FragColor = vec4(uColor, a);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useFrame(() => {
    const c = xp.c;
    const o = smooth(c, 3.8, 4.1) * (1 - smooth(c, 4.75, 5.0));
    material.uniforms.uOpacity.value = o;
    if (mesh.current) mesh.current.visible = o > 0.001;
  });

  return (
    <mesh ref={mesh} position={[0, -2.7, -80]} rotation={[-Math.PI / 2, 0, 0]} material={material}>
      <planeGeometry args={[GRID_SIZE, GRID_SIZE]} />
    </mesh>
  );
}
