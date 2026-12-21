"use client";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Clouds, Cloud } from "@react-three/drei";
import { DoubleSide, MeshBasicMaterial, MeshStandardMaterial, Quaternion, Vector3, type Group, type Mesh } from "three";
import type { Exhibit } from "@/data/exhibits";
import { asset } from "@/lib/asset";
import { usePlateTexture } from "./usePlateTexture";
import { reduced } from "./rig";
import { Spot } from "./Spot";
import { Figure, bronze, resin, useSurface } from "./Figure";

const SODIUM = "#ffd9a0";
const BRASS = { color: "#b08d57", metalness: 1, roughness: 0.32 } as const;
const STEEL = { color: "#8d9093", metalness: 1, roughness: 0.4 } as const;

/** Exhibits that are full monuments: they get their own staging instead of a turning object on a plinth. */
export const MONUMENTS = new Set<Exhibit["art"]>(["statues", "toppling", "smoke", "fossil", "engineer"]);

export function VaultRoom({ length, children }: { length: number; children: ReactNode }) {
  const mid = -length / 2 + 10;
  const floor = useSurface("concrete_floor_02", 4, length / 4);
  const wall = useSurface("concrete_slab_wall", 1, 3);
  return (
    <group>
      <color attach="background" args={["#000"]} />
      <fog attach="fog" args={["#000", 4, 30]} />
      <ambientLight intensity={0.25} />
      <hemisphereLight args={["#9aa3ad", "#000", 0.5]} />
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, mid]}>
        <planeGeometry args={[14, length]} />
        <meshStandardMaterial {...floor} color="#6b6862" metalness={0.2} />
      </mesh>
      {/* Board-formed concrete walls: stepped slabs of uneven depth. */}
      {Array.from({ length: Math.ceil(length / 3) }, (_, i) =>
        [-1, 1].map((s) => (
          <mesh key={`${i}${s}`} position={[s * (6.4 + ((i * 7 + (s + 1) * 3) % 5) * 0.12), 4, 8 - i * 3]}>
            <boxGeometry args={[0.6, 8, 2.9]} />
            <meshStandardMaterial {...wall} color="#8a8781" />
          </mesh>
        )),
      )}
      {Array.from({ length: Math.ceil(length / 6) }, (_, i) => (
        <mesh key={`b${i}`} position={[0, 7.6, 6 - i * 6]}>
          <boxGeometry args={[13.6, 0.7, 0.9]} />
          <meshStandardMaterial {...wall} color="#5b5955" />
        </mesh>
      ))}
      {children}
    </group>
  );
}

function Form({ exhibit }: { exhibit: Exhibit }) {
  const plate = usePlateTexture(exhibit);
  switch (exhibit.art) {
    case "key":
      return (
        <group rotation-z={0.3}>
          <mesh position-y={0.28}><torusGeometry args={[0.18, 0.045, 16, 40]} /><meshStandardMaterial {...BRASS} /></mesh>
          <mesh position-y={-0.12}><cylinderGeometry args={[0.03, 0.03, 0.62, 16]} /><meshStandardMaterial {...BRASS} /></mesh>
          {[-0.3, -0.2, -0.38].map((y, i) => (
            <mesh key={i} position={[0.07 + i * 0.02, y, 0]}><boxGeometry args={[0.1 + i * 0.03, 0.04, 0.03]} /><meshStandardMaterial {...BRASS} /></mesh>
          ))}
        </group>
      );
    case "cassette":
      return (
        <group rotation-x={-0.2}>
          <mesh><boxGeometry args={[0.8, 0.5, 0.09]} /><meshStandardMaterial color="#1b1a18" roughness={0.4} /></mesh>
          <mesh position-z={0.046}><planeGeometry args={[0.66, 0.2]} /><meshStandardMaterial color="#e6dcc3" /></mesh>
          {[-0.18, 0.18].map((x) => (
            <mesh key={x} position={[x, -0.08, 0.05]}><torusGeometry args={[0.07, 0.015, 8, 24]} /><meshStandardMaterial {...STEEL} /></mesh>
          ))}
        </group>
      );
    case "memory":
      return (
        <group>
          <mesh><sphereGeometry args={[0.09, 32, 32]} /><meshStandardMaterial color="#fff2d8" emissive="#ffdfa6" emissiveIntensity={3} /></mesh>
          <mesh><icosahedronGeometry args={[0.42, 1]} /><meshStandardMaterial color={SODIUM} wireframe transparent opacity={0.35} /></mesh>
          <pointLight intensity={2} distance={3} color={SODIUM} />
        </group>
      );
    case "orb":
      return (
        <mesh>
          <sphereGeometry args={[0.32, 48, 48]} />
          {exhibit.id === "warm-stone"
            ? <meshStandardMaterial color="#2c2723" roughness={0.85} emissive="#5a2a12" emissiveIntensity={0.5} />
            : <meshStandardMaterial color="#c9b48a" metalness={1} roughness={0.15} />}
        </mesh>
      );
    case "monolith":
      return (
        <mesh position-y={0.25}>
          <boxGeometry args={[0.36, 1.1, 0.18]} />
          <meshBasicMaterial color="#000" />
        </mesh>
      );
    case "dish":
      return (
        <group rotation-x={-0.6}>
          <mesh rotation-x={Math.PI / 2}><sphereGeometry args={[0.5, 40, 12, 0, Math.PI * 2, 0, 0.7]} /><meshStandardMaterial {...STEEL} side={DoubleSide} /></mesh>
          <mesh position-y={0.25}><cylinderGeometry args={[0.012, 0.012, 0.5]} /><meshStandardMaterial {...STEEL} /></mesh>
        </group>
      );
    default:
      // Paper and image artefacts are shown as their archival plate, mounted in steel.
      return (
        <group rotation-x={-0.15}>
          <mesh><boxGeometry args={[0.72, 0.9, 0.03]} /><meshStandardMaterial {...STEEL} /></mesh>
          <mesh position-z={0.016}><planeGeometry args={[0.66, 0.825]} /><meshBasicMaterial map={plate} /></mesh>
        </group>
      );
  }
}

type Placement = { exhibit: Exhibit; side: number; x: number; z: number; onInspect: (id: string) => void };

function useHover() {
  const [hover, setHover] = useState(false);
  return {
    hover,
    bind: (onClick: () => void) => ({
      onPointerOver: (e: { stopPropagation: () => void }) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "zoom-in"; },
      onPointerOut: () => { setHover(false); document.body.style.cursor = ""; },
      onClick: (e: { stopPropagation: () => void }) => { e.stopPropagation(); onClick(); },
    }),
  };
}

export function Artifact(props: Placement) {
  if (MONUMENTS.has(props.exhibit.art)) return <Monument {...props} />;
  return <SmallArtifact {...props} />;
}

function SmallArtifact({ exhibit, side, x, z, onInspect }: Placement) {
  const turn = useRef<Group>(null);
  const { hover, bind } = useHover();
  useFrame((_, dt) => {
    if (turn.current && !reduced()) turn.current.rotation.y += dt * (hover ? 0.9 : 0.18);
  });
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.55}>
        <boxGeometry args={[1, 1.1, 1]} />
        <meshStandardMaterial color="#34322e" roughness={0.9} />
      </mesh>
      <mesh position-y={1.105}>
        <boxGeometry args={[1.02, 0.01, 1.02]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <Spot position={[-side * 0.6, 5.5, 0.6]} target={[0, 1.2, 0]} angle={0.26} penumbra={0.7} intensity={hover ? 260 : 170} distance={9} color={SODIUM} />
      <group ref={turn} position-y={1.6} {...bind(() => onInspect(exhibit.id))}>
        <Form exhibit={exhibit} />
      </group>
    </group>
  );
}

/** A rope that follows two moving points. */
function useRopes(count: number) {
  const refs = useRef<(Mesh | null)[]>([]);
  const up = useMemo(() => new Vector3(0, 1, 0), []);
  const set = (i: number, a: Vector3, b: Vector3) => {
    const m = refs.current[i];
    if (!m) return;
    const d = b.clone().sub(a);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.scale.set(1, d.length(), 1);
    m.quaternion.copy(new Quaternion().setFromUnitVectors(up, d.normalize()));
  };
  return { refs, set, count };
}

const CROWD = [
  { x: -1.1, z: 1.9, model: "hoodie", at: 0.1 },
  { x: -0.45, z: 2.3, model: "casual", at: 0.3 },
  { x: 0.2, z: 2.0, model: "hoodie", at: 0.5 },
  { x: 0.85, z: 2.4, model: "casual", at: 0.2 },
  { x: 1.4, z: 1.95, model: "hoodie", at: 0.4 },
] as const;

function Toppling() {
  const statue = useRef<Group>(null);
  const { refs, set } = useRopes(CROWD.length);
  const mat = useMemo(() => bronze(), []);
  const people = useMemo(() => resin(), []);
  const chest = useMemo(() => new Vector3(), []);
  const hand = useMemo(() => new Vector3(), []);
  useFrame(({ clock }) => {
    // The figure strains forward and settles back, never quite falling: the moment before.
    const tilt = reduced() ? 0.42 : 0.36 + Math.sin(clock.elapsedTime * 0.6) * 0.08;
    if (statue.current) statue.current.rotation.x = tilt;
    chest.set(0, 0.5 + 1.45 * Math.cos(tilt), -0.9 + 1.45 * Math.sin(tilt));
    CROWD.forEach((p, i) => set(i, chest, hand.set(p.x, 1.05, p.z - 0.25)));
  });
  return (
    <group>
      <mesh position={[0, 0.25, -0.9]}><boxGeometry args={[1.2, 0.5, 1.2]} /><meshStandardMaterial color="#4a4743" roughness={0.9} /></mesh>
      <group ref={statue} position={[0, 0.5, -0.9]}>
        <Figure model="suit" height={1.9} clip="Idle_Neutral" material={mat} />
      </group>
      {CROWD.map((p, i) => (
        <Figure key={i} model={p.model} height={1.7} clip="Run_Back" at={p.at} material={people} position={[p.x, 0, p.z]} rotation-y={Math.PI} />
      ))}
      {CROWD.map((_, i) => (
        <mesh key={`r${i}`} ref={(m) => { refs.current[i] = m; }}>
          <cylinderGeometry args={[0.012, 0.012, 1, 6]} />
          <meshStandardMaterial color="#b39b6e" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function SmokedFace() {
  const marble = useSurface("marble_01", 1);
  const stone = useMemo(() => new MeshStandardMaterial({ ...marble, color: "#9b9893" }), [marble]);
  const veil = useMemo(() => new MeshStandardMaterial({ color: "#5d5b57", roughness: 1 }), []);
  return (
    <group>
      <mesh position-y={0.4}><boxGeometry args={[1, 0.8, 1]} /><meshStandardMaterial {...marble} color="#6e6b66" /></mesh>
      <Figure model="suit" height={1.85} clip="Idle_Neutral" material={stone} position-y={0.8} />
      {/* Censorship is guaranteed by the solid veil; the clouds only give it motion. */}
      <mesh position={[0, 2.5, 0.02]} material={veil}><sphereGeometry args={[0.2, 24, 24]} /></mesh>
      <Clouds texture={asset("/textures/smoke.png")} limit={80} material={MeshBasicMaterial}>
        <Cloud position={[0, 2.6, 0]} seed={4} segments={26} bounds={[0.22, 0.3, 0.22]} volume={0.34} smallestVolume={0.15} growth={1.5} speed={reduced() ? 0 : 0.25} opacity={0.9} color="#6f6c68" fade={0} />
      </Clouds>
    </group>
  );
}

function Monument({ exhibit, side, x, z, onInspect }: Placement) {
  const { hover, bind } = useHover();
  const mat = useMemo(() => bronze(), []);
  const face = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  return (
    <group position={[x, 0, z]} rotation-y={face}>
      <Spot position={[0, 6.5, 2.2]} target={[0, 1.2, 0]} angle={0.42} penumbra={0.75} intensity={hover ? 420 : 300} distance={12} color={SODIUM} />
      <group {...bind(() => onInspect(exhibit.id))}>
        {exhibit.art === "statues" && (
          <group>
            <mesh position-y={0.3}><boxGeometry args={[3.2, 0.6, 1.1]} /><meshStandardMaterial color="#3d3b37" roughness={0.85} /></mesh>
            {[-1, 0, 1].map((i) => (
              <Figure key={i} model="suit" height={1.85} clip="Idle_Neutral" at={i * 0.4 + 0.5} material={mat} hide={/Head/} position={[i * 1, 0.6, 0]} />
            ))}
          </group>
        )}
        {exhibit.art === "toppling" && <Toppling />}
        {exhibit.art === "smoke" && <SmokedFace />}
        {exhibit.art === "fossil" && (
          <group>
            <mesh position-y={0.15}><boxGeometry args={[3.4, 0.3, 1.8]} /><meshStandardMaterial color="#3d3b37" roughness={0.85} /></mesh>
            <Figure model="trex" height={2.3} clip="TRex_Idle" play position={[-0.4, 0.3, 0]} rotation-y={0.5} />
            <Figure model="raptor" height={0.8} clip="Velociraptor_Idle" play position={[1.2, 0.3, 0.4]} rotation-y={-0.8} />
          </group>
        )}
        {exhibit.art === "engineer" && (
          <group>
            <Figure model="desk" height={1.05} position={[0, 0, -0.25]} />
            <Figure model="laptop" height={0.24} position={[0, 1.05, -0.3]} rotation-y={Math.PI} />
            <pointLight position={[0, 1.35, 0]} intensity={1.6} distance={2.5} color="#cfe3ff" />
            <Figure model="hoodie" height={1.72} clip="Interact" play position={[0, 0, 0.45]} rotation-y={Math.PI} />
          </group>
        )}
      </group>
    </group>
  );
}
