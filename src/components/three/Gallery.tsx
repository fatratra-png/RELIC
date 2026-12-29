"use client";
import { useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, Object3D, Shape, ShapeGeometry, TubeGeometry, Vector3, type DirectionalLight } from "three";
import type { Placed } from "./Vault";
import { GALLERY_FLOOR, PLASTER, SCREED } from "./noise";
import { Floor } from "./Floor";
import { Dust } from "./Atmosphere";
import { GOLD } from "./Relics";

const WALL = "#ecebe6";

/** Daylight that walks with the visitor, so one small shadow map covers whatever stretch of aisle is in view. */
function Skylight() {
  const light = useRef<DirectionalLight>(null);
  const [target] = useState(() => new Object3D());
  useFrame(({ camera }) => {
    // Whole metres only: a shadow map that slides continuously makes shadow edges crawl.
    const z = Math.round(camera.position.z) - 8;
    light.current?.position.set(1.4, 9, z + 3);
    target.position.set(0, 0, z);
  });
  return (
    <>
      <primitive object={target} />
      <directionalLight ref={light} target={target} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} shadow-normalBias={0.03} shadow-radius={4}>
        <orthographicCamera attach="shadow-camera" args={[-12, 12, 12, -12, 1, 20]} />
      </directionalLight>
    </>
  );
}

/** Each relic stands before an arched niche in its own deep colour, so pale walls never swallow it. */
const NICHES = ["#39494a", "#4a3634", "#3b4252", "#414a3c", "#4b3a32", "#4a4234", "#3c464e", "#443d4e"];
const ARCH = (() => {
  const s = new Shape();
  s.moveTo(-1.35, 0); s.lineTo(1.35, 0); s.lineTo(1.35, 2.7); s.absarc(0, 2.7, 1.35, 0, Math.PI, false); s.lineTo(-1.35, 0);
  return s;
})();
const ARCH_FACE = new ShapeGeometry(ARCH, 40);
const ARCH_TRIM = new TubeGeometry(new CatmullRomCurve3(ARCH.getSpacedPoints(160).slice(0, -1).map((p) => new Vector3(p.x, p.y, 0)), true, "catmullrom", 0), 320, 0.028, 8, true);

export function GalleryRoom({ length, works, children }: { length: number; works: Placed[]; children: ReactNode }) {
  const mid = -length / 2 + 10;
  return (
    <group>
      <color attach="background" args={[WALL]} />
      <fog attach="fog" args={[WALL, 18, 60]} />
      <ambientLight intensity={0.7} />
      <hemisphereLight args={["#ffffff", "#b9a98c", 1]} />
      <Skylight />
      <Dust count={Math.round(length * 1.5)} area={[9, 4.5, length]} position={[0, 2.4, mid]} color="#c9a864" opacity={0.4} size={0.014} />
      <Floor position={[0, 0, mid]} size={[10.4, length]} surface={GALLERY_FLOOR} color="#d9d4ca" shine={0.9} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 5.2, 2.5, mid]} rotation-y={-s * Math.PI / 2}>
          <planeGeometry args={[length, 5]} />
          <meshStandardMaterial {...PLASTER} color={WALL} />
        </mesh>
      ))}
      {/* Skirting shadow gap where wall meets floor. */}
      {[-1, 1].map((s) => (
        <mesh key={`k${s}`} position={[s * 5.18, 0.04, mid]}>
          <boxGeometry args={[0.04, 0.08, length]} />
          <meshBasicMaterial color="#a9a8a2" />
        </mesh>
      ))}
      <mesh position={[0, 2.5, mid - length / 2]}>
        <planeGeometry args={[10.4, 5]} />
        <meshStandardMaterial {...PLASTER} color="#e9e6df" />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, 5, mid]}>
        <planeGeometry args={[10.4, length]} />
        <meshBasicMaterial color="#e2e2de" />
      </mesh>
      {[-1.6, 1.6].map((x) => (
        <mesh key={x} position={[x, 4.97, mid]}>
          <boxGeometry args={[0.18, 0.04, length]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      {Array.from({ length: Math.floor(length / 24) }, (_, i) => (
        <mesh key={i} position={[0, 0.23, -8 - i * 24]}>
          <boxGeometry args={[0.9, 0.46, 2.6]} />
          <meshStandardMaterial {...SCREED} color="#d8d6cf" />
        </mesh>
      ))}
      {works.map((w, i) => (
        <group key={w.exhibit.id} position={[w.side * 5.17, 0.1, w.z]} rotation-y={-w.side * Math.PI / 2}>
          <mesh geometry={ARCH_FACE}><meshStandardMaterial {...PLASTER} color={NICHES[i % NICHES.length]} /></mesh>
          <mesh geometry={ARCH_TRIM}><meshStandardMaterial {...GOLD} /></mesh>
        </group>
      ))}
      {children}
    </group>
  );
}
