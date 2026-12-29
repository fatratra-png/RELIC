"use client";
import { useMemo, useRef, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, CanvasTexture, MathUtils, Object3D, Vector3, type BufferGeometry, type Group, type Mesh, type MeshBasicMaterial, type ShaderMaterial, type SpotLight } from "three";
import type { Exhibit } from "@/data/exhibits";
import { Floor } from "./Floor";
import { Beam, Dust } from "./Atmosphere";
import { reduced } from "./rig";
import { HEROES } from "./Heroes";
import { GOLD, RELICS } from "./Relics";
import { CONCRETE, MARBLE, RUBBER, VAULT_FLOOR } from "./noise";

const SODIUM = "#ffd9a0";

export type Placed = { exhibit: Exhibit; side: number; x: number; z: number };

const LAMPS = 4;
const DOWN = new Vector3(0, -1, 0);

/**
 * Four real lamps shared by the whole aisle: exhibit i is always served by lamp i % 4. A lamp only moves on when
 * its exhibit is 16 m away, by when it has faded out, and a painted pool of light stands in for it out there.
 */
function Lamps({ works, hovered }: { works: Placed[]; hovered: RefObject<string | null> }) {
  const lamps = useRef<(SpotLight | null)[]>([]);
  const beams = useRef<(Mesh<BufferGeometry, ShaderMaterial> | null)[]>([]);
  const pools = useRef<(Mesh<BufferGeometry, MeshBasicMaterial> | null)[]>([]);
  const glow = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(64, 64, 8, 64, 64, 64);
    g.addColorStop(0, "rgba(255,217,160,.5)");
    g.addColorStop(0.5, "rgba(255,217,160,.25)");
    g.addColorStop(1, "rgba(255,217,160,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new CanvasTexture(c);
  }, []);
  const down = useMemo(() => new Vector3(), []);
  const targets = useMemo(() => Array.from({ length: LAMPS }, () => new Object3D()), []);

  useFrame(({ camera }, dt) => {
    const centre = camera.position.z - 5;
    const near = (z: number) => 1 - MathUtils.smoothstep(Math.abs(z - centre), 9, 15);
    works.forEach((w, i) => {
      const pool = pools.current[i];
      if (pool) pool.material.opacity = 1 - near(w.z);
    });
    lamps.current.forEach((lamp, k) => {
      let best: Placed | undefined;
      for (let i = k; i < works.length; i += LAMPS)
        if (!best || Math.abs(works[i].z - centre) < Math.abs(best.z - centre)) best = works[i];
      if (!lamp || !best) return;
      const on = hovered.current === best.exhibit.id;
      const target = targets[k];
      if (target.position.z !== best.z) lamp.intensity = 0;
      lamp.position.set(best.x - best.side * 2.6, 6.5, best.z + 0.6);
      target.position.set(best.x, 1.2, best.z);
      lamp.angle = 0.44;
      lamp.distance = 12;
      lamp.intensity = MathUtils.damp(lamp.intensity, (on ? 420 : 300) * near(best.z), 8, dt);
      const beam = beams.current[k];
      if (!beam) return;
      // The cone of lit air hangs from the lamp, leans at its target and stops at the floor.
      down.subVectors(target.position, lamp.position).normalize();
      // Narrower than the light itself and lifted clear of the floor, so its edge never slices through a wall.
      const spread = Math.tan(lamp.angle) * 0.62;
      const reach = (lamp.position.y - 0.04) / (-down.y + spread * Math.hypot(down.x, down.z));
      beam.position.copy(lamp.position).addScaledVector(down, reach / 2);
      beam.quaternion.setFromUnitVectors(DOWN, down);
      const wide = spread * reach;
      beam.scale.set(wide, reach, wide);
      beam.material.uniforms.power.value = lamp.intensity * 0.00055;
    });
  });

  return (
    <>
      {targets.map((t, k) => (
        <group key={k}>
          <primitive object={t} />
          <spotLight ref={(l) => { lamps.current[k] = l; }} target={t} penumbra={0.75} intensity={0} color={SODIUM} castShadow shadow-mapSize={[512, 512]} shadow-bias={-0.0006} shadow-normalBias={0.1} shadow-radius={4} shadow-camera-near={1} />
          <Beam ref={(m) => { beams.current[k] = m; }} radius={1} height={1} taper={0.03} power={0} color={SODIUM} />
        </group>
      ))}
      {works.map((w, i) => (
        <mesh key={w.exhibit.id} ref={(m: Mesh<BufferGeometry, MeshBasicMaterial> | null) => { pools.current[i] = m; }} rotation-x={-Math.PI / 2} position={[w.x, 0.02, w.z]}>
          <planeGeometry args={[4.4, 4.4]} />
          <meshBasicMaterial map={glow} transparent blending={AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

export function VaultRoom({ length, works, hovered, children }: { length: number; works: Placed[]; hovered: RefObject<string | null>; children: ReactNode }) {
  const mid = -length / 2 + 10;
  return (
    <group>
      <color attach="background" args={["#000"]} />
      <fog attach="fog" args={["#000", 4, 30]} />
      <ambientLight intensity={0.25} />
      <hemisphereLight args={["#9aa3ad", "#000", 0.5]} />
      <Floor position={[0, 0, mid]} size={[14, length]} surface={VAULT_FLOOR} color="#a39d92" shine={1.6} />
      {/* Board-formed concrete walls: stepped slabs of uneven depth. */}
      {Array.from({ length: Math.ceil(length / 3) }, (_, i) =>
        [-1, 1].map((s) => (
          <mesh key={`${i}${s}`} position={[s * (6.4 + ((i * 7 + (s + 1) * 3) % 5) * 0.12), 4, 8 - i * 3]}>
            <boxGeometry args={[0.6, 8, 2.9]} />
            <meshStandardMaterial {...CONCRETE} color="#8a8781" />
          </mesh>
        )),
      )}
      {Array.from({ length: Math.ceil(length / 6) }, (_, i) => (
        <mesh key={`b${i}`} position={[0, 7.6, 6 - i * 6]}>
          <boxGeometry args={[13.6, 0.7, 0.9]} />
          <meshStandardMaterial {...CONCRETE} color="#5b5955" />
        </mesh>
      ))}
      <Lamps works={works} hovered={hovered} />
      <Dust count={Math.round(length * 6)} area={[11, 6, length]} position={[0, 3, mid]} />
      {children}
    </group>
  );
}

type Placement = Placed & { hovered: RefObject<string | null>; onInspect: (id: string) => void };

/** Pointer handlers for an exhibit; `hovered` is read by the lamps every frame, so hovering never re-renders. */
const bind = ({ exhibit, hovered, onInspect }: Placement) => ({
  onPointerOver: (e: { stopPropagation: () => void }) => { e.stopPropagation(); hovered.current = exhibit.id; document.body.style.cursor = "zoom-in"; },
  onPointerOut: () => { if (hovered.current === exhibit.id) hovered.current = null; document.body.style.cursor = ""; },
  onClick: (e: { stopPropagation: () => void }) => { e.stopPropagation(); onInspect(exhibit.id); },
});

export function Artifact(props: Placement) {
  if (props.exhibit.wing === "heroes") return <Monument {...props} />;
  return <SmallArtifact {...props} />;
}

function SmallArtifact(props: Placement) {
  const { exhibit, x, z, hovered } = props;
  const Relic = RELICS[exhibit.id];
  const turn = useRef<Group>(null);
  useFrame((_, dt) => {
    if (turn.current && !reduced()) turn.current.rotation.y += dt * (hovered.current === exhibit.id ? 0.9 : 0.18);
  });
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.55}><boxGeometry args={[0.95, 1.1, 0.95]} /><meshStandardMaterial {...MARBLE} color="#f2efe8" /></mesh>
      <mesh position-y={1.112}><boxGeometry args={[1, 0.024, 1]} /><meshStandardMaterial {...GOLD} /></mesh>
      {/* A matt pad, so nothing slips. */}
      <mesh position-y={1.13}><cylinderGeometry args={[0.36, 0.36, 0.02, 48]} /><meshStandardMaterial {...RUBBER} color="#1d1c1b" /></mesh>
      <group ref={turn} position-y={1.86} {...bind(props)}>
        <Relic />
      </group>
    </group>
  );
}

function Monument(props: Placement) {
  const { exhibit, side, x, z } = props;
  const Hero = HEROES[exhibit.id];
  return (
    <group position={[x, 0, z]} rotation-y={side < 0 ? Math.PI / 2 : -Math.PI / 2} {...bind(props)}>
      <Hero />
    </group>
  );
}
