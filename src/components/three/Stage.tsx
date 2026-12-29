"use client";
import { Suspense, createContext, useContext, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { CameraRig, type Pose } from "./rig";

const Lite = createContext(false);
/** True on phones, and on any machine that has shown it cannot keep up: expensive effects should stand down. */
export const useLite = () => useContext(Lite);

/** The canvas every room is shown in. Quality only ever steps down, so it never flickers between two looks. */
export function Stage({ rig, fov, far, children }: { rig: Pose; fov: number; far: number; children: ReactNode }) {
  const [lite, setLite] = useState(() => typeof window !== "undefined" && matchMedia("(pointer: coarse)").matches);
  return (
    <Canvas dpr={lite ? 1 : [1, 1.5]} camera={{ fov, near: 0.1, far }}>
      <Lite value={lite}>
        <CameraRig rig={rig} />
        <Suspense fallback={null}>
          {/* Inside Suspense, so loading is not mistaken for a slow machine. */}
          <PerformanceMonitor bounds={() => [28, 60]} onDecline={() => setLite(true)} />
          {children}
        </Suspense>
      </Lite>
    </Canvas>
  );
}
