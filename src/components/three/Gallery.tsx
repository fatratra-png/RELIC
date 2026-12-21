"use client";
import { useMemo, useState, type ReactNode } from "react";
import { AdditiveBlending, CanvasTexture } from "three";
import type { Exhibit } from "@/data/exhibits";
import { useSurface } from "./Figure";
import { usePlateTexture } from "./usePlateTexture";

const WALL = "#ecebe6";

/** Soft pool of light on the wall above each work: the gallery's track lighting, faked as a decal. */
function useWash() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 320;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(128, 40, 10, 128, 120, 200);
    g.addColorStop(0, "rgba(255,248,232,.55)");
    g.addColorStop(1, "rgba(255,248,232,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 320);
    return new CanvasTexture(c);
  }, []);
}

export function GalleryRoom({ length, children }: { length: number; children: ReactNode }) {
  const mid = -length / 2 + 10;
  const floor = useSurface("concrete_floor_02", 3, length / 3);
  return (
    <group>
      <color attach="background" args={[WALL]} />
      <fog attach="fog" args={[WALL, 18, 60]} />
      <ambientLight intensity={1.1} />
      <hemisphereLight args={["#ffffff", "#b9a98c", 1.2]} />
      <directionalLight position={[2, 10, 4]} intensity={0.8} />
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, mid]}>
        <planeGeometry args={[10.4, length]} />
        <meshStandardMaterial {...floor} color="#d9d4ca" roughness={0.35} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 5.2, 2.5, mid]} rotation-y={-s * Math.PI / 2}>
          <planeGeometry args={[length, 5]} />
          <meshStandardMaterial color={WALL} roughness={1} />
        </mesh>
      ))}
      {/* Skirting shadow gap where wall meets floor. */}
      {[-1, 1].map((s) => (
        <mesh key={`k${s}`} position={[s * 5.18, 0.04, mid]}>
          <boxGeometry args={[0.04, 0.08, length]} />
          <meshBasicMaterial color="#a9a8a2" />
        </mesh>
      ))}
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
        <mesh key={i} position={[0, 0.23, -4 - i * 24]}>
          <boxGeometry args={[0.9, 0.46, 2.6]} />
          <meshStandardMaterial color="#d8d6cf" roughness={0.8} />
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
          <meshStandardMaterial color="#1c1e1c" roughness={0.45} />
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
