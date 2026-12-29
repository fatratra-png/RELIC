"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { LinearMipmapLinearFilter, MeshStandardMaterial, PlaneGeometry, type Group, type Matrix4, type ShaderMaterial } from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { mirrored, type Grown } from "./noise";
import { useLite } from "./Stage";

/**
 * Ground that truly mirrors the room. three's Reflector renders the scene from below the floor; the noise material
 * then decides, texel by texel, how much shows and how blurred: puddles and polish reflect, dust and prints do not.
 */
function Mirror({ size: [w, h], surface, color, shine, zone, ...props }: FloorProps) {
  const group = useRef<Group>(null);
  const mirror = useMemo(() => {
    const r = new Reflector(new PlaneGeometry(w, h), { textureWidth: 768, textureHeight: 432, multisample: 0, clipBias: 0.002 });
    const texture = r.getRenderTarget().texture;
    texture.generateMipmaps = true;
    texture.minFilter = LinearMipmapLinearFilter;
    // Reflector keeps writing to this matrix after its own material is replaced.
    const original = r.material as ShaderMaterial;
    const matrix = original.uniforms.textureMatrix.value as Matrix4;
    original.dispose();
    r.material = Object.assign(new MeshStandardMaterial({ color }), mirrored(surface, { texture, matrix, shine }));
    r.receiveShadow = true;
    return r;
  }, [w, h, surface, color, shine]);
  // A mirror costs a second render, so it exists only while the visitor can see it.
  useFrame(({ camera: { position } }) => {
    if (zone && group.current) group.current.visible = position.z > zone[0] && position.z < zone[1];
  });
  useEffect(() => () => { mirror.dispose(); mirror.geometry.dispose(); }, [mirror]);
  return <group {...props} ref={group} rotation-x={-Math.PI / 2}><primitive object={mirror} /></group>;
}

type FloorProps = {
  position: [number, number, number];
  size: [number, number];
  surface: Grown;
  color: string;
  /** Strength of the reflection where the surface is smooth. */
  shine: number;
  /** Camera z range in which this floor can be seen at all. */
  zone?: [number, number];
};

export function Floor(props: FloorProps) {
  const lite = useLite();
  if (!lite) return <Mirror {...props} />;
  return (
    <mesh position={props.position} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={props.size} />
      <meshStandardMaterial {...props.surface} color={props.color} />
    </mesh>
  );
}
