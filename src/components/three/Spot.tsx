"use client";
import { useState, type ComponentProps } from "react";
import { Object3D } from "three";

type Vec = [number, number, number];

/** A spotlight whose target lives in the scene graph, so it actually aims where it is told (target is relative to the parent). */
export function Spot({ target, ...props }: Omit<ComponentProps<"spotLight">, "target"> & { target: Vec }) {
  const [t] = useState(() => new Object3D());
  return (
    <>
      <primitive object={t} position={target} />
      <spotLight target={t} {...props} />
    </>
  );
}
