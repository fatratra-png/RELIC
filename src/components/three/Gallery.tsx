"use client";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, CanvasTexture, Object3D, type DirectionalLight } from "three";
import type { Exhibit } from "@/data/exhibits";
import { GALLERY_FLOOR, PLASTER, POLISH, SCREED } from "./noise";
import { Floor } from "./Floor";
import { Dust } from "./Atmosphere";
import { usePlateTexture } from "./usePlateTexture";

const WALL = "#ecebe6";

/** Soft pool of light on the wall above each work: the gallery's track lighting, faked as a decal. */
function useWash() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 320;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(128, 90, 10, 128, 128, 126);
    g.addColorStop(0, "rgba(255,244,222,.3)");
    g.addColorStop(1, "rgba(255,248,232,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 320);
    return new CanvasTexture(c);
  }, []);
}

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

export function GalleryRoom({ length, children }: { length: number; children: ReactNode }) {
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
      {children}
    </group>
  );
}

export function FramedWork({
  exhibit, side, x, z, onInspect,
}: { exhibit: Exhibit; side: number; x: number; z: number; onInspect: (id: string) => void }) {
  const plate = usePlateTexture(exhibit);
  const wash = useWash();
  const [hover, setHover] = useState(false);
  return (
    <group position={[x, 1.75, z]} rotation-y={side < 0 ? Math.PI / 2 : -Math.PI / 2}>
      <mesh position={[0, 0.6, -0.12]}>
        <planeGeometry args={[4, 5]} />
        <meshBasicMaterial map={wash} transparent blending={AdditiveBlending} depthWrite={false} />
      </mesh>
      <group
        position-z={hover ? 0.04 : 0}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "zoom-in"; }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = ""; }}
        onClick={(e) => { e.stopPropagation(); onInspect(exhibit.id); }}
      >
        <mesh>
          <boxGeometry args={[2.3, 2.85, 0.08]} />
          <meshStandardMaterial {...POLISH} color="#1c1e1c" roughness={0.25} />
        </mesh>
        <mesh position-z={0.045}>
          <planeGeometry args={[2.16, 2.7]} />
          <meshBasicMaterial color="#f7f7f3" />
        </mesh>
        <mesh position-z={0.05}>
          <planeGeometry args={[1.68, 2.1]} />
          <meshBasicMaterial map={plate} toneMapped={false} />
        </mesh>
      </group>
      {/* Wall label. */}
      <mesh position={[1.55, -0.95, -0.1]}>
        <planeGeometry args={[0.36, 0.22]} />
        <meshBasicMaterial color="#fbfbf9" />
      </mesh>
    </group>
  );
}
