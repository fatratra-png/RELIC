"use client";
import { useEffect, useMemo, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { AnimationMixer, Box3, Vector3, type Material, type Mesh, type Object3D, type SkinnedMesh } from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { asset } from "@/lib/asset";

/** CC0 bodies (Quaternius via poly.pizza), used as armatures: RELIC dresses them. Credits live in the README. */
export const MODELS = {
  suit: "/models/businessman.glb",
  hoodie: "/models/hoodie.glb",
  casual: "/models/casual.glb",
} as const;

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
 * A model clone re-cast in our materials and frozen `at` seconds into a clip, like a statue.
 */
export function Figure({
  model, height, clip, at = 0, material, hide, held, ...props
}: GroupProps & {
  model: keyof typeof MODELS;
  height: number;
  clip?: string;
  at?: number;
  /** One cast for the whole body, or a choice by the model's own material name (Skin, Hair, Suit…). */
  material: Material | ((name: string) => Material);
  /** Mesh names matching this are hidden (e.g. /Head/ for headless statues). */
  hide?: RegExp;
  /** Things fixed to bones, in metres: { WristR: <Sword /> }. */
  held?: Record<string, ReactNode>;
}) {
  const gltf = useGLTF(asset(MODELS[model]));
  const scene = useMemo(() => {
    const s = clone(gltf.scene);
    s.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      if (hide?.test(m.name)) m.visible = false;
      m.material = typeof material === "function" ? material((m.material as Material).name) : material;
    });
    normalise(s, height);
    return s;
  }, [gltf.scene, material, hide, height]);

  // Posed before anything is hung on the bones, so what they hold follows the pose.
  useEffect(() => {
    const a = clip && gltf.animations.find((x) => x.name.endsWith(`|${clip}`));
    if (!a) return;
    const mixer = new AnimationMixer(scene);
    mixer.clipAction(a).play();
    mixer.setTime(at);
    return () => void mixer.stopAllAction();
  }, [scene, gltf.animations, clip, at]);

  return (
    <group {...props}>
      <primitive object={scene} />
      {Object.entries(held ?? {}).map(([name, child]) => {
        const bone = scene.getObjectByName(name);
        return bone && <Held key={name} bone={bone}>{child}</Held>;
      })}
    </group>
  );
}

/** Undoes the model's own scale, so whatever hangs on a bone is still measured in metres. */
function Held({ bone, children }: { bone: Object3D; children: ReactNode }) {
  const scale = useMemo(() => 1 / bone.getWorldScale(new Vector3()).x, [bone]);
  return createPortal(<group scale={scale}>{children}</group>, bone);
}
