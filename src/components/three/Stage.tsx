"use client";
import { Suspense, createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor, SoftShadows } from "@react-three/drei";
import { MeshStandardMaterial, PCFShadowMap, type Group, type Mesh } from "three";
import { CameraRig, type Pose } from "./rig";

/** Remembered between rooms, so a slow machine is only found out once per visit. */
let slow = false;
const Lite = createContext(false);
/** True on phones, and on any machine that has shown it cannot keep up: expensive effects should stand down. */
export const useLite = () => useContext(Lite);

/** Everything solid casts and receives; glows, decals and light shafts do neither. */
function Solid({ children }: { children: ReactNode }) {
  const root = useRef<Group>(null);
  useLayoutEffect(() => {
    root.current?.traverse((o) => {
      const { isMesh, material } = o as Mesh;
      if (isMesh && material instanceof MeshStandardMaterial && !material.transparent) o.castShadow = o.receiveShadow = true;
    });
  }, []);
  return <group ref={root}>{children}</group>;
}

/** The canvas every room is shown in. Quality only ever steps down, so it never flickers between two looks. */
export function Stage({ rig, fov, far, children }: { rig: Pose; fov: number; far: number; children: ReactNode }) {
  const [lite, setLite] = useState(() => slow || (typeof window !== "undefined" && matchMedia("(pointer: coarse)").matches));
  return (
    <Canvas shadows={{ type: PCFShadowMap }} dpr={lite ? 1 : [1, 1.5]} camera={{ fov, near: 0.1, far }}>
      <Lite value={lite}>
        <CameraRig rig={rig} />
        <Suspense fallback={null}>
          {/* Inside Suspense, so loading is not mistaken for a slow machine. */}
          <PerformanceMonitor bounds={() => [28, 60]} iterations={6} onDecline={() => { slow = true; setLite(true); }} />
          {/* Shadows sharpen at the point of contact and blur with distance; lite keeps three's plain soft filter. */}
          {!lite && <SoftShadows size={14} samples={8} />}
          <Solid>{children}</Solid>
        </Suspense>
      </Lite>
    </Canvas>
  );
}
