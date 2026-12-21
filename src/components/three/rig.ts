"use client";
import { useFrame } from "@react-three/fiber";
import { gsap } from "gsap";

/** Camera pose that GSAP tweens; R3F only copies it onto the camera each frame. */
export type Pose = { px: number; py: number; pz: number; tx: number; ty: number; tz: number };

export const reduced = () =>
  typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function moveTo(rig: Pose, to: Pose, duration = 1.4, ease = "power3.inOut") {
  return gsap.to(rig, { ...to, duration: reduced() ? 0 : duration, ease, overwrite: true });
}

export function CameraRig({ rig }: { rig: Pose }) {
  useFrame(({ camera }) => {
    camera.position.set(rig.px, rig.py, rig.pz);
    camera.lookAt(rig.tx, rig.ty, rig.tz);
  });
  return null;
}
