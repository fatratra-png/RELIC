"use client";
import { useEffect, useMemo, type ComponentProps } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { AnimationMixer, Box3, MeshStandardMaterial, Vector3, type Material, type Mesh, type Object3D, type SkinnedMesh } from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { asset } from "@/lib/asset";
import { reduced } from "./rig";
import { PATINA, SKIN, WAX } from "./noise";

/** CC0 models (Quaternius via poly.pizza, Poly Haven). Credits live in the README. */
export const MODELS = {
  suit: "/models/businessman.glb",
  hoodie: "/models/hoodie.glb",
  casual: "/models/casual.glb",
  trex: "/models/trex.glb",
  raptor: "/models/raptor.glb",
  desk: "/models/metal_office_desk/metal_office_desk.gltf",
  laptop: "/models/classic_laptop/classic_laptop.gltf",
} as const;

/** The models ship with one roughness for everything; eyes and claws should gleam, cloth should not. First match wins. */
const ROUGHNESS: [RegExp, number][] = [
  [/^Eye$/, 0.08],
  [/^Black$|^Red$/, 0.2],
  [/^Skin/, 0.48],
  [/^Hair|^Eyebrows/, 0.6],
  [/Green|Yellow|Brown$/, 0.5],
  [/^Suit|^Tie/, 0.8],
  [/^White|Purple|Blue|Red_Dark/, 0.95],
];

type GroupProps = Omit<ComponentProps<"group">, "children">;

/** Scales a freshly cloned scene so its bounding box is `height` tall and its feet sit on y = 0. */
function normalise(scene: Object3D, height: number) {
  // Skinned vertices are only placed once bone matrices exist; compute them before measuring.
  scene.updateMatrixWorld(true);
  scene.traverse((o) => (o as SkinnedMesh).skeleton?.update());
  const box = new Box3().setFromObject(scene, true);
  const size = box.getSize(new Vector3());
  const k = height / (size.y || 1);
  scene.scale.setScalar(k);
  scene.position.y = -box.min.y * k;
}

/**
 * A model clone, optionally re-skinned in one material, posed by a clip.
 * `play` loops the clip; otherwise the pose is frozen at `at` seconds, like a cast.
 */
export function Figure({
  model, height, clip, at = 0, play = false, material, hide, ...props
}: GroupProps & {
  model: keyof typeof MODELS;
  height: number;
  clip?: string;
  at?: number;
  play?: boolean;
  material?: Material;
  /** Mesh names matching this are hidden (e.g. /Head/ for headless statues). */
  hide?: RegExp;
}) {
  const gltf = useGLTF(asset(MODELS[model]));
  const scene = useMemo(() => {
    const s = clone(gltf.scene);
    s.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      if (hide?.test(m.name)) m.visible = false;
      if (material) m.material = material;
      else if (m.material instanceof MeshStandardMaterial) {
        const { name } = m.material;
        const rule = ROUGHNESS.find(([match]) => match.test(name));
        if (rule) {
          m.material = m.material.clone();
          (m.material as MeshStandardMaterial).roughness = rule[1];
          if (name.startsWith("Skin")) Object.assign(m.material, SKIN);
        }
      }
    });
    normalise(s, height);
    return s;
  }, [gltf.scene, material, hide, height]);

  const mixer = useMemo(() => new AnimationMixer(scene), [scene]);
  const animate = play && !reduced();

  useEffect(() => {
    const a = clip && gltf.animations.find((x) => x.name.endsWith(clip));
    if (!a) return;
    const action = mixer.clipAction(a).play();
    if (!animate) mixer.setTime(at);
    return () => void action.stop();
  }, [mixer, gltf.animations, clip, at, animate]);

  useFrame((_, dt) => {
    if (animate) mixer.update(dt);
  });

  return (
    <group {...props}>
      <primitive object={scene} />
    </group>
  );
}

export const bronze = () => Object.assign(new MeshStandardMaterial({ color: "#7a5c34", metalness: 1 }), PATINA);
export const wax = () => Object.assign(new MeshStandardMaterial({ color: "#cfbf9f", roughness: 0.5 }), WAX);

