"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { DigGrid, Spores } from "@/components/experience/scene/Backdrop";
import { darkness } from "@/components/experience/scene/ground";
import { sample, stepBob } from "@/components/experience/scene/path";
import { Portrait } from "@/components/experience/scene/Portrait";
import { Screens, type ScreenProject } from "@/components/experience/scene/Screens";
import { TRex } from "@/components/experience/scene/TRex";
import { markSceneReady, xp } from "@/components/experience/state";

const DAY = new THREE.Color("#3a4e1d");
const BLACK = new THREE.Color("#111111");

/** Moves the camera along the route, eased, with a little pointer parallax and the T-Rex's footfalls. */
function Rig() {
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3());
  const goal = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3() }), []);
  const first = useRef(true);

  useFrame((_, delta) => {
    const narrow = Math.min(1, Math.max(0.35, size.width / size.height / 1.5));
    const { pos, look: target } = sample(xp.c, narrow);
    goal.pos.set(pos[0] + xp.pointer.x * 0.25, pos[1] - xp.pointer.y * 0.15, pos[2]);
    goal.look.set(target[0], target[1], target[2]);
    if (first.current) {
      camera.position.copy(goal.pos);
      look.current.copy(goal.look);
      first.current = false;
    }
    const k = 1 - Math.exp(-delta * 3.2);
    camera.position.lerp(goal.pos, k);
    look.current.lerp(goal.look, k);
    // The bob is added after easing, so each step lands crisply.
    camera.position.y += stepBob(xp.c) - (camera.userData.bob ?? 0);
    camera.userData.bob = stepBob(xp.c);
    camera.lookAt(look.current);
  }, -1);

  return null;
}

/**
 * Fog fades far things into the chapters' ground colours: jungle green for your name and the contact
 * form, black for the walking T-Rex and the dig site. The canvas itself is see-through; the
 * ground and the landscape on it are drawn behind it by Scenery.
 */
function Haze() {
  const { scene } = useThree();
  const color = useMemo(() => new THREE.Color(), []);

  useFrame(() => {
    color.copy(DAY).lerp(BLACK, darkness(xp.c));
    if (scene.fog) scene.fog.color.copy(color);
  });

  return null;
}

/** Tells the gate that the textures have loaded (rendered inside the Suspense boundary). */
function Ready() {
  useEffect(() => {
    markSceneReady();
  }, []);
  return null;
}

export default function Scene({ projects }: { projects: ScreenProject[] }) {
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 45, near: 0.1, far: 300, position: [0, 0, 6.2] }}
      aria-hidden
    >
      <fog attach="fog" args={["#3a4e1d", 18, 64]} />
      <Haze />
      <Rig />
      <hemisphereLight args={["#ffffff", "#2a2a24", 1.6]} />
      <directionalLight position={[2, 6, 5]} intensity={1.4} />
      <Spores count={1400} />
      <TRex />
      <DigGrid />
      <Suspense fallback={null}>
        <Portrait />
        <Screens projects={projects} />
        <Ready />
      </Suspense>
    </Canvas>
  );
}
