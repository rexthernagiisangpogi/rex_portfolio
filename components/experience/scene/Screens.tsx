"use client";

import { useTexture, useVideoTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { smooth, xp } from "@/components/experience/state";
import { chapterIndex } from "@/lib/navigation";

/** `demo` is a phone screen recording, shown on a phone in front of the cover. */
export type ScreenProject = { slug: string; title: string; image: string; demo?: string };

const RADIUS = 7;
const WIDTH = 5.2;
const HEIGHT = WIDTH / 1.6;
const SPACING = 0.86; // radians between screens
const CENTER = new THREE.Vector3(0, 0, -80); // the camera's spot in the Work chapter
const WORK = chapterIndex("work");

// The phone: a portrait recording on the right-hand side of the screen.
const PHONE_HEIGHT = HEIGHT * 0.94;
const PHONE_ANGLE = -0.25; // radians around the ring; negative is to the right
const PHONE_DEPTH = RADIUS - 0.35;

const phoneVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** A rounded phone: black bezel, the recording inside, a thin lime edge. */
const phoneFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform float uOpacity;
  uniform float uBright;
  uniform vec3 uBezel;
  uniform vec3 uAccent;
  varying vec2 vUv;

  float box(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float outer = box(p, uSize * 0.5, 0.16);
    if (outer > 0.0) discard;
    float bezel = 0.045;
    vec2 inner = uSize * 0.5 - bezel;
    float screen = box(p, inner, 0.12);
    vec3 col = screen < 0.0 ? texture2D(uMap, p / (inner * 2.0) + 0.5).rgb * uBright : uBezel;
    col = mix(col, uAccent, smoothstep(-0.012, 0.0, outer));
    gl_FragColor = vec4(col, uOpacity);
  }
`;

/** Images flipped horizontally, because we see the curved screens from the inside. */
function prepare(texture: THREE.Texture) {
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.x = -1;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function Screen({
  project,
  index,
  texture,
  phone,
}: {
  project: ScreenProject;
  index: number;
  texture: THREE.Texture;
  phone?: THREE.VideoTexture;
}) {
  const router = useRouter();
  const group = useRef<THREE.Group>(null);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        toneMapped: false,
        side: THREE.DoubleSide,
      }),
    [texture],
  );
  const frameMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#d8f15a"),
        transparent: true,
        toneMapped: false,
      }),
    [],
  );
  const phoneSize = useMemo(() => {
    const video = phone?.image as HTMLVideoElement | undefined;
    const aspect = video?.videoWidth ? video.videoWidth / video.videoHeight : 9 / 19.5;
    return [PHONE_HEIGHT * aspect, PHONE_HEIGHT] as const;
  }, [phone]);
  const phoneMaterial = useMemo(
    () =>
      phone &&
      new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: phone },
          uSize: { value: new THREE.Vector2(...phoneSize) },
          uOpacity: { value: 0 },
          uBright: { value: 1 },
          // Hand-written colours are converted to linear, like the rest of the scene.
          uBezel: { value: new THREE.Color("#111111").convertSRGBToLinear() },
          uAccent: { value: new THREE.Color("#d8f15a").convertSRGBToLinear() },
        },
        vertexShader: phoneVertex,
        fragmentShader: phoneFragment,
        transparent: true,
        toneMapped: false,
      }),
    [phone, phoneSize],
  );
  const arc = WIDTH / RADIUS;
  // On phones the edges of the screen are off view, so the phone moves to the middle.
  const narrow = useThree((state) => state.size.width < 700);
  const phoneAngle = narrow ? 0 : PHONE_ANGLE;

  useFrame(() => {
    const c = xp.c;
    const visible = smooth(c, 3.85, 4.15) * (1 - smooth(c, 4.7, 4.95));
    const scroll = (xp.pins[WORK] ?? 0) * (xp.workCount - 1);
    const offset = index - scroll;
    const g = group.current;
    if (!g) return;
    g.visible = visible > 0.001;
    // Rotate each screen around the camera; the active one faces it squarely.
    g.rotation.y = Math.PI - offset * SPACING;
    const focus = 1 - Math.min(1, Math.abs(offset));
    material.opacity = visible * (0.35 + 0.65 * focus);
    // Screens off to the side dim; with a phone in front, the cover steps back so the
    // recording reads first.
    material.color.setScalar((0.3 + 0.7 * focus) * (phone ? 0.7 : 1));
    frameMaterial.opacity = visible * focus;

    if (phone && phoneMaterial) {
      phoneMaterial.uniforms.uOpacity.value = visible * (0.3 + 0.7 * focus);
      phoneMaterial.uniforms.uBright.value = 0.35 + 0.65 * focus;
      // Only play while the screens are on view.
      const video = phone.image as HTMLVideoElement;
      if (visible > 0.001 && video.paused) void video.play().catch(() => {});
      if (visible <= 0.001 && !video.paused) video.pause();
    }
  });

  return (
    <group ref={group} position={CENTER}>
      <mesh
        material={material}
        onClick={() => router.push(`/projects/${project.slug}`)}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <cylinderGeometry args={[RADIUS, RADIUS, HEIGHT, 48, 1, true, -arc / 2, arc]} />
      </mesh>
      {phoneMaterial && (
        <mesh
          material={phoneMaterial}
          position={[Math.sin(phoneAngle) * PHONE_DEPTH, 0, Math.cos(phoneAngle) * PHONE_DEPTH]}
          rotation={[0, Math.PI + phoneAngle, 0]}
          renderOrder={1}
          onClick={(e) => {
            // The phone is where the app can be tried, so it opens there.
            e.stopPropagation();
            router.push(`/projects/${project.slug}#try`);
          }}
        >
          <planeGeometry args={[phoneSize[0], phoneSize[1]]} />
        </mesh>
      )}
      {/* A lime rail under the active screen. */}
      <mesh material={frameMaterial} position={[0, -HEIGHT / 2 - 0.18, 0]}>
        <cylinderGeometry
          args={[RADIUS - 0.01, RADIUS - 0.01, 0.06, 48, 1, true, -arc / 2, arc * 0.35]}
        />
      </mesh>
    </group>
  );
}

function DemoScreen({ project, index }: { project: ScreenProject; index: number }) {
  const cover = useTexture(project.image);
  const prepared = useMemo(() => prepare(cover), [cover]);
  const phone = useVideoTexture(project.demo!, {
    muted: true,
    loop: true,
    start: false,
    playsInline: true,
  });
  return <Screen project={project} index={index} texture={prepared} phone={phone} />;
}

function ImageScreen({ project, index }: { project: ScreenProject; index: number }) {
  const texture = useTexture(project.image);
  const prepared = useMemo(() => prepare(texture), [texture]);
  return <Screen project={project} index={index} texture={prepared} />;
}

/** Your projects on curved screens around the camera, over the dig site; scrolling turns the ring. */
export function Screens({ projects }: { projects: ScreenProject[] }) {
  useEffect(() => {
    xp.workCount = Math.max(1, projects.length);
  }, [projects.length]);

  return (
    <>
      {projects.map((p, i) =>
        p.demo ? (
          <DemoScreen key={p.slug} project={p} index={i} />
        ) : (
          <ImageScreen key={p.slug} project={p} index={i} />
        ),
      )}
    </>
  );
}
