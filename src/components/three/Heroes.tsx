"use client";
import { useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, CanvasTexture, DoubleSide, ExtrudeGeometry, LatheGeometry, MeshStandardMaterial, PlaneGeometry, Shape, Vector2, Vector3, type BufferGeometry, type Group, type Mesh, type PointLight } from "three";
import { AMBER, ASHLAR, CLOTH, CONCRETE, EMBER, FROST, HAMMERED, LEATHER, MARBLE, MENDED, PATINA, POLISH, WOOD, type Grown } from "./noise";
import { Beacon, COPPER, GOLD, IRON, Leaves, SILVER, beat, lathe, tube, wrap } from "./Relics";
import { Figure } from "./Figure";
import { Dust } from "./Atmosphere";
import { reduced } from "./rig";

/** A material of our own for the model armatures, which take objects rather than JSX. */
export const cast = (surface: Grown, params: ConstructorParameters<typeof MeshStandardMaterial>[0]) => Object.assign(new MeshStandardMaterial(params), surface);

const marble = cast(MARBLE, { color: "#a3a5a8", roughness: 0.75 });
const bronze = cast(PATINA, { color: "#8a673a", metalness: 1 });
const blackened = cast(HAMMERED, { color: "#2b2c30", metalness: 1, roughness: 0.42 });
const pale = cast(HAMMERED, { color: "#aeb6be", metalness: 1, roughness: 0.4 });
const inkCloth = cast(CLOTH, { color: "#23242b", roughness: 1 });
const greyCloth = cast(CLOTH, { color: "#8d97a3", roughness: 1 });
const leather = cast(LEATHER, { color: "#5b3a26", roughness: 0.75 });
const slag = cast(EMBER, { color: "#2a201c", emissive: "#ff7418", emissiveIntensity: 2.4 });
const quarry = cast(CONCRETE, { color: "#a19b90" });
const nothing = new MeshStandardMaterial({ visible: false });

/** A cloak that hangs from the shoulders and never quite settles. `wind` is how far the hem travels, in metres. */
export function Cloak({ width = 0.46, flare = 0.62, length = 1.3, wind = 0.07, wrapAround = 1.35, children, ...props }: Omit<React.ComponentProps<"group">, "children"> & { width?: number; flare?: number; length?: number; wind?: number; wrapAround?: number; children: ReactNode }) {
  const mesh = useRef<Mesh>(null);
  const geometry = useMemo(() => new PlaneGeometry(1, 1, 44, 26), []);
  const here = useMemo(() => new Vector3(), []);
  const drawn = useRef(false);
  useFrame(({ clock, camera }) => {
    if (!mesh.current || (drawn.current && (reduced() || mesh.current.getWorldPosition(here).distanceTo(camera.position) > 14))) return;
    drawn.current = true;
    const t = beat(clock.elapsedTime), p = mesh.current.geometry.attributes.position as BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const u = (i % 45) / 44 - 0.5, v = Math.floor(i / 45) / 26;
      const a = u * 2 * wrapAround, r = width / 2 + (flare - width / 2) * v ** 1.3;
      // Folds deepen towards the hem and travel sideways in the draught.
      const fold = 0.075 * v * Math.sin(u * 34 + Math.sin(t * 0.7) * 0.6) + 0.03 * v * Math.sin(u * 71 + 2);
      const gust = wind * v * v * (Math.sin(t * 1.15 + u * 4 - v * 3) + 0.5 * Math.sin(t * 1.9 + v * 5));
      p.setXYZ(i, Math.sin(a) * (r + fold), -v * length + 0.02 * Math.cos(u * 34) * v, -Math.cos(a) * (r * 0.72 + fold) - gust);
    }
    p.needsUpdate = true;
    mesh.current.geometry.computeVertexNormals();
  });
  return <group {...props}><mesh ref={mesh} geometry={geometry} frustumCulled={false} castShadow>{children}</mesh></group>;
}

/** A gown turned on a lathe, then pleated: folds run the full length and open at the floor. */
export function gown(points: [number, number][], pleats: number, depth: number) {
  const g = new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 160);
  const p = g.attributes.position as BufferAttribute, top = points[points.length - 1][1];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), low = Math.max(0, 1 - y / top);
    const k = 1 + depth * low * (Math.sin(a * pleats + low * 1.5) + 0.4 * Math.sin(a * pleats * 2.3 + 1));
    p.setXYZ(i, x * k, y, z * k);
  }
  g.computeVertexNormals();
  return g;
}

const Plinth = ({ size, children }: { size: [number, number, number]; children?: ReactNode }) => (
  <mesh position-y={size[1] / 2}><boxGeometry args={size} />{children ?? <meshStandardMaterial {...MARBLE} color="#5d5a55" />}</mesh>
);

const QUEEN_GOWN = gown([[0.62, 0], [0.5, 0.12], [0.36, 0.45], [0.25, 0.8], [0.17, 1.06], [0.15, 1.16]], 17, 0.13);
const ICE = lathe([[0, 0], [0.026, 0.02], [0.02, 0.16], [0, 0.26]], 5).toNonIndexed();
ICE.computeVertexNormals();
const Ice = ({ color = "#d8effa" }) => <meshPhysicalMaterial {...FROST} color={color} emissive="#5fb0d8" emissiveIntensity={0.35} roughness={0.14} clearcoat={1} flatShading />;

function SnowQueen() {
  return (
    <group>
      <Plinth size={[1.7, 0.5, 1.7]} />
      <group position-y={0.5}>
        <Figure model="casual" height={1.9} clip="Interact" at={0.55} material={marble} hide={/Legs|Feet/} held={{
          Head: (
            // Not a circlet: a thicket of icicles, tallest at the back.
            <group position={[0, 0.16, -0.02]}>
              {Array.from({ length: 17 }, (_, i) => {
                const a = (i / 17) * Math.PI * 2, back = 0.5 - 0.5 * Math.cos(a);
                return <mesh key={i} geometry={ICE} position={[Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12]} rotation={[Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35]} scale={[1, 0.6 + 1.1 * back + 0.3 * (i % 2), 1]}><Ice /></mesh>;
              })}
            </group>
          ),
          WristR: <mesh geometry={ICE} position={[0, 0.1, 0.02]} rotation-z={0.5} scale={[1.3, 0.9, 0.5]}><meshPhysicalMaterial {...POLISH} color="#eaf4ff" metalness={1} roughness={0.04} emissive="#9fd8ff" emissiveIntensity={0.5} flatShading /></mesh>,
        }} />
        <mesh geometry={QUEEN_GOWN}><meshStandardMaterial {...MARBLE} color="#a3a5a8" roughness={0.75} /></mesh>
        <Cloak position={[0, 1.5, 0.02]} length={1.48} flare={0.85} width={0.5} wind={0.05}><meshStandardMaterial {...CLOTH} color="#8fa3b4" roughness={1} side={DoubleSide} /></Cloak>
        {/* Rime climbing the hem and the stone. */}
        {Array.from({ length: 30 }, (_, i) => {
          const a = i * 2.4, r = 0.62 + ((i * 0.37) % 1) * 0.2;
          return <mesh key={i} geometry={ICE} position={[Math.cos(a) * r, -0.02, Math.sin(a) * r]} rotation={[Math.sin(a) * 0.5, i, -Math.cos(a) * 0.5]} scale={0.4 + ((i * 0.618) % 1) * 1.1}><Ice /></mesh>;
        })}
      </group>
      <Dust count={90} area={[2.6, 3, 2.6]} position={[0, 1.8, 0]} color="#e8f6ff" size={0.045} opacity={0.8} />
      <pointLight position={[0.5, 2.4, 1.2]} color="#a8dcff" intensity={2.4} distance={4} />
    </group>
  );
}

/** The chart sewn into the cloak: stars of a few sizes, joined into routes. */
function useStarChart() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const x = c.getContext("2d")!;
    x.fillStyle = "#000"; x.fillRect(0, 0, 1024, 1024);
    const at = (i: number): [number, number] => [((i * 0.754877) % 1) * 1024, ((i * 0.569840) % 1) * 1024];
    x.strokeStyle = "rgba(255,205,120,.4)"; x.lineWidth = 1.6;
    for (let i = 0; i < 46; i++) {
      const [ax, ay] = at(i);
      let best = 1e9, to: [number, number] = [ax, ay];
      for (let j = 0; j < 46; j++) { const [bx, by] = at(j), d = Math.hypot(ax - bx, ay - by); if (j > i && d < best) { best = d; to = [bx, by]; } }
      x.beginPath(); x.moveTo(ax, ay); x.lineTo(...to); x.stroke();
    }
    for (let i = 0; i < 420; i++) {
      const [sx, sy] = at(i), r = i < 46 ? 5 : 1 + ((i * 0.37) % 1) * 1.6;
      x.fillStyle = i < 46 ? "#ffe2a6" : "#a9c4ff";
      x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fill();
    }
    return new CanvasTexture(c);
  }, []);
}

function StarNavigator() {
  const chart = useStarChart();
  const rings = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = beat(clock.elapsedTime) * 0.16;
    rings.current?.children.forEach((r, i) => r.rotation.set(1.2 + i * 0.35 + Math.sin(t + i) * 0.15, t * (1 + i * 0.4), i * 0.7));
  });
  return (
    <group>
      <mesh position-y={0.25}><cylinderGeometry args={[0.95, 1.02, 0.5, 64]} /><meshStandardMaterial {...MARBLE} color="#4c4e58" /></mesh>
      <group position-y={0.5}>
        <Figure model="hoodie" height={1.85} clip="Wave" at={0.5} material={bronze} held={{
          WristL: <group position={[0, 0.2, 0]}><Beacon color="#ffe9b8" size={0.05} /></group>,
          Head: <group position={[0, 0.12, 0.13]}>{[-0.05, 0.05].map((x) => <mesh key={x} position-x={x} rotation-x={Math.PI / 2}><torusGeometry args={[0.038, 0.009, 10, 28]} /><meshStandardMaterial {...GOLD} /></mesh>)}</group>,
        }} />
        <Cloak position={[0, 1.42, 0]} length={1.36} flare={0.78} width={0.5} wind={0.11}><meshStandardMaterial {...CLOTH} color="#28376b" roughness={0.9} emissive="#ffffff" emissiveMap={chart} emissiveIntensity={1.5} side={DoubleSide} /></Cloak>
      </group>
      <group ref={rings} position-y={1.5}>
        {[1.12, 1.2, 1.28].map((r, i) => (
          <group key={r}>
            <mesh><torusGeometry args={[r, 0.011, 10, 140]} /><meshStandardMaterial {...GOLD} /></mesh>
            <mesh position={[r, 0, 0]}><sphereGeometry args={[0.045 - i * 0.008, 24, 18]} /><meshStandardMaterial {...(i === 1 ? SILVER : GOLD)} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

const HAT = lathe([[0.36, -0.03], [0.37, -0.015], [0.2, 0.07], [0.06, 0.15], [0, 0.18], [0, 0.15], [0.19, 0.045], [0.36, -0.03]], 56);
const VEIL = lathe([[0.1, -0.1], [0.128, -0.03], [0.13, 0.02], [0.118, 0.035]], 32);
const SASH = wrap(0.17, 0.12, 4, 0.02);
/** A brush stroke through the air: thick where it lands, thin where it lifts. */
const STROKE = (() => {
  const g = tube([[-1.35, 0.2, 0.5], [-0.8, 1.1, 0.75], [-0.1, 0.7, 0.55], [0.1, 1.7, 0.25], [-0.6, 2.25, 0.1], [-1.1, 1.75, 0.0]], 0.05, 200);
  const p = g.attributes.position as BufferAttribute;
  const rings = 201, sides = 11, mid = new Vector3(), v = new Vector3();
  for (let i = 0; i < rings; i++) {
    mid.set(0, 0, 0);
    for (let j = 0; j < sides - 1; j++) mid.add(v.fromBufferAttribute(p, i * sides + j));
    mid.divideScalar(sides - 1);
    const t = i / 200, k = 0.1 + 1.05 * Math.sin(Math.PI * t) ** 0.7 * (0.65 + 0.35 * Math.sin(t * 19));
    for (let j = 0; j < sides; j++) { v.fromBufferAttribute(p, i * sides + j).sub(mid); v.z *= 0.28; v.multiplyScalar(k).add(mid); p.setXYZ(i * sides + j, v.x, v.y, v.z); }
  }
  g.computeVertexNormals();
  return g;
})();
const BOLTS = [0, 1, 2].map((k) => {
  const pts = Array.from({ length: 11 }, (_, i) => [0.35 + i * 0.1 + (k - 1) * 0.05 * i * 0.3, 0.35 + i * 0.19 + (i % 2 ? 0.09 : -0.07) * (1 + k * 0.4), 0.45 - i * 0.04 + (((i * 7 + k * 5) % 5) - 2) * 0.06] as const);
  const s: BufferGeometry[] = pts.slice(1).map((b, i) => tube([[...pts[i]], [...b]], 0.013 - k * 0.003, 2));
  return s;
});

function Duellist({ body, cloth, clip, at, scarf, blade, ...props }: { body: MeshStandardMaterial; cloth: MeshStandardMaterial; clip: string; at: number; scarf: string; blade: ReactNode } & Omit<React.ComponentProps<"group">, "children">) {
  return (
    <group {...props}>
      <Figure model="hoodie" height={1.78} clip={clip} at={at} material={(name) => (/Purple|LightBlue|White/.test(name) ? cloth : body)} held={{
        Head: (
          <group>
            <mesh geometry={HAT} position={[0, 0.2, 0]} rotation-x={0.12}><meshStandardMaterial {...WOOD} color={body === blackened ? "#1c1815" : "#a08c6c"} roughness={1} side={DoubleSide} /></mesh>
            <mesh geometry={VEIL} position={[0, 0.035, 0.03]}><meshStandardMaterial {...CLOTH} color={scarf} side={DoubleSide} /></mesh>
          </group>
        ),
        Hips: <mesh geometry={SASH} position-y={0.08}><meshStandardMaterial {...CLOTH} color={scarf} /></mesh>,
        WristR: blade,
      }} />
      <Cloak position={[0, 1.4, -0.02]} width={0.2} flare={0.2} wrapAround={0.9} length={0.95} wind={0.34}><meshStandardMaterial {...CLOTH} color={scarf} side={DoubleSide} /></Cloak>
    </group>
  );
}

function InkAndLightning() {
  const flash = useRef<PointLight>(null);
  const bolts = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    // Gentle flicker only: three forks taking turns, never a strobe.
    bolts.current?.children.forEach((b, i) => { b.visible = reduced() || Math.sin(t * 1.7 + i * 2.1) > -0.35; });
    if (flash.current) flash.current.intensity = reduced() ? 4 : 4 + 1.2 * Math.sin(t * 2.3);
  });
  return (
    <group>
      {[-1, 1].map((s) => <group key={s} position-x={s * 0.98}><Plinth size={[1.5, 0.35, 1.5]}><meshStandardMaterial {...ASHLAR} color={s < 0 ? "#3a3a3e" : "#a9adb2"} /></Plinth></group>)}
      <group position-y={0.35}>
        <Duellist position={[-0.85, 0, -0.1]} rotation-y={0.95} body={blackened} cloth={inkCloth} clip="Idle_Sword" at={0.3} scarf="#7c1f24" blade={
          // A brush as long as a staff.
          <group position={[0, 0.1, 0.02]} rotation-x={Math.PI / 2}>
            <mesh><cylinderGeometry args={[0.016, 0.02, 1.1, 16]} /><meshStandardMaterial {...WOOD} color="#8a5a34" /></mesh>
            <mesh position-y={0.66} geometry={lathe([[0, -0.12], [0.03, -0.1], [0.042, 0], [0.02, 0.12], [0, 0.2]], 24)}><meshStandardMaterial color="#0b0b0e" roughness={0.12} /></mesh>
            <mesh position-y={0.55}><cylinderGeometry args={[0.03, 0.022, 0.06, 20]} /><meshStandardMaterial {...GOLD} /></mesh>
          </group>
        } />
        <Duellist position={[0.9, 0, -0.1]} rotation-y={-0.95} body={pale} cloth={greyCloth} clip="Sword_Slash" at={0.35} scarf="#d9a441" blade={
          <group position={[0, 0.1, 0.02]} rotation-x={Math.PI / 2}>
            <mesh position-y={0.42}><boxGeometry args={[0.012, 0.8, 0.045]} /><meshStandardMaterial {...POLISH} color="#e8eef5" metalness={1} roughness={0.12} emissive="#8fb8ff" emissiveIntensity={0.7} /></mesh>
            <mesh><cylinderGeometry args={[0.018, 0.018, 0.24, 14]} /><meshStandardMaterial {...LEATHER} color="#2a3550" /></mesh>
            <mesh position-y={0.125} rotation-y={0.785}><boxGeometry args={[0.09, 0.016, 0.09]} /><meshStandardMaterial {...GOLD} /></mesh>
          </group>
        } />
        <mesh geometry={STROKE}><meshPhysicalMaterial color="#08080b" roughness={0.16} clearcoat={1} clearcoatRoughness={0.08} /></mesh>
        <group ref={bolts}>
          {BOLTS.map((b, k) => <group key={k}>{b.map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color="#000" emissive="#a9c8ff" emissiveIntensity={6} /></mesh>)}</group>)}
        </group>
        <pointLight ref={flash} position={[0.8, 1.5, 0.7]} color="#9cc0ff" intensity={4} distance={4} />
      </group>
    </group>
  );
}

const TRICORN = (() => {
  const s = new Shape();
  s.absarc(0, 0, 0.25, 0, Math.PI * 2, false);
  const g = new ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 72 });
  const flat = g.attributes.position as BufferAttribute;
  // Brim turned up on three sides.
  for (let i = 0; i < flat.count; i++) {
    const x = flat.getX(i), y = flat.getY(i), z = flat.getZ(i), r = Math.hypot(x, y), a = Math.atan2(x, y);
    const up = Math.max(0, (r - 0.1) / 0.15) ** 1.5 * (0.5 - 0.5 * Math.cos(a * 3)) * 0.16, k = 1 - up * 1.5;
    flat.setXYZ(i, x * k, z + up, y * k);
  }
  g.computeVertexNormals();
  return g;
})();
const CROWN = lathe([[0.125, 0], [0.13, 0.05], [0.11, 0.1], [0, 0.125]], 40);
const COAT = gown([[0.42, 0.42], [0.33, 0.6], [0.24, 0.85], [0.19, 1.05], [0.185, 1.1]], 9, 0.12);
const CUTLASS = (() => {
  const s = new Shape();
  s.moveTo(-0.02, 0); s.lineTo(0.025, 0); s.quadraticCurveTo(0.06, 0.4, -0.06, 0.74); s.quadraticCurveTo(-0.02, 0.4, -0.02, 0);
  return new ExtrudeGeometry(s, { depth: 0.006, bevelSize: 0.004, bevelThickness: 0.004, curveSegments: 24 });
})();

function BrothersOfTheTide() {
  const wheel = useRef<Group>(null);
  const heat = useRef<PointLight>(null);
  useFrame(({ clock }) => {
    const t = beat(clock.elapsedTime);
    if (wheel.current) wheel.current.rotation.z = Math.sin(t * 0.35) * 0.35;
    if (heat.current) heat.current.intensity = 3.4 + Math.sin(t * 3.1) * 0.4 + Math.sin(t * 7.3) * 0.25;
    slag.emissiveIntensity = 2.4 + 0.9 * Math.sin(t * 1.3);
  });
  return (
    <group>
      {/* A length of deck for a plinth. */}
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[(i - 4) * 0.36, 0.17, 0]}><boxGeometry args={[0.345, 0.34, 1.7]} /><meshStandardMaterial {...WOOD} color={i % 2 ? "#6d4f35" : "#5e432d"} /></mesh>)}
      <group position-y={0.34}>
        <group position={[-0.72, 0, -0.1]} rotation-y={0.25}>
          <Figure model="suit" height={1.86} clip="Idle_Sword" at={0.2} material={(n) => (/Suit|Tie|Black/.test(n) ? leather : bronze)} held={{
            Head: (
              <group position={[0, 0.17, 0.01]} rotation-x={-0.08} scale={1.12}>
                <mesh geometry={TRICORN}><meshStandardMaterial {...LEATHER} color="#2c211c" side={DoubleSide} /></mesh>
                <mesh geometry={CROWN}><meshStandardMaterial {...LEATHER} color="#2c211c" side={DoubleSide} /></mesh>
              </group>
            ),
            WristR: <group position={[0, 0.1, 0.02]} rotation-x={Math.PI / 2}>
              <mesh geometry={CUTLASS} position-y={0.06} rotation-y={Math.PI / 2}><meshStandardMaterial {...SILVER} /></mesh>
              <mesh><cylinderGeometry args={[0.016, 0.018, 0.14, 14]} /><meshStandardMaterial {...LEATHER} color="#3b2418" /></mesh>
              <mesh position-y={0.02} rotation-y={Math.PI / 2}><torusGeometry args={[0.055, 0.008, 10, 30, Math.PI]} /><meshStandardMaterial {...GOLD} /></mesh>
            </group>,
          }} />
          <mesh geometry={COAT} scale={[1.12, 1, 0.9]}><meshStandardMaterial {...LEATHER} color="#4c2f20" side={DoubleSide} /></mesh>
          <mesh geometry={SASH} position-y={1.0} scale={[1.28, 1, 1.05]}><meshStandardMaterial {...CLOTH} color="#28606b" /></mesh>
        </group>
        <group position={[0.8, 0, 0]} rotation-y={-0.3}>
          <Figure model="casual" height={1.8} clip="Idle_Neutral" at={0.4} material={slag} />
          <mesh position={[0, 1.33, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.17, 0.022, 12, 40]} /><meshStandardMaterial {...IRON} /></mesh>
          <pointLight ref={heat} position={[0, 1.1, 0.6]} color="#ff6a2c" distance={4.5} />
          <Dust count={70} area={[1, 2.4, 1]} position={[0, 1.7, 0]} color="#ff8a3c" size={0.03} opacity={1} />
        </group>
        <group position={[0.05, 0.98, -0.55]}>
          <group ref={wheel}>
            {[0.42, 0.3].map((r) => <mesh key={r}><torusGeometry args={[r, 0.028, 12, 64]} /><meshStandardMaterial {...WOOD} color="#7a5230" /></mesh>)}
            {Array.from({ length: 8 }, (_, i) => <mesh key={i} rotation-z={(i / 8) * Math.PI * 2} position={[Math.sin(-(i / 8) * Math.PI * 2) * 0.3, Math.cos((i / 8) * Math.PI * 2) * 0.3, 0]}><cylinderGeometry args={[0.014, 0.018, 0.56, 12]} /><meshStandardMaterial {...WOOD} color="#8a6038" /></mesh>)}
            <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[0.07, 0.07, 0.09, 28]} /><meshStandardMaterial {...GOLD} /></mesh>
          </group>
          <mesh position={[0, -0.5, -0.08]}><boxGeometry args={[0.16, 0.98, 0.12]} /><meshStandardMaterial {...WOOD} color="#5e432d" /></mesh>
        </group>
      </group>
    </group>
  );
}

function WallGiant() {
  const giant = useRef<Group>(null);
  useFrame(({ clock }) => {
    // One breath every nine seconds.
    if (giant.current) giant.current.position.z = -2.7 + 0.05 * Math.sin(beat(clock.elapsedTime) * 0.7);
  });
  return (
    <group>
      <group ref={giant} position={[0, -3.1, -2.7]} rotation-x={0.26}>
        <Figure model="hoodie" height={6.6} clip="Interact" at={0.4} material={(n) => (n === "Hair" ? nothing : quarry)} held={{
          // Long enough asleep for a garden to start.
          Head: <Leaves curve={[[-0.36, 0.62, 0.1], [-0.15, 0.86, 0.1], [0.15, 0.86, 0], [0.36, 0.62, -0.1]]} count={46} size={0.3} color="#5c7038" />,
        }} />
      </group>
      {/* What fell when he moved. */}
      {Array.from({ length: 26 }, (_, i) => {
        const a = i * 2.4, r = 0.6 + ((i * 0.618) % 1) * 1.7, k = 0.08 + ((i * 0.37) % 1) ** 2 * 0.42;
        return <mesh key={i} position={[Math.cos(a) * r * 1.2, k * 0.35, -0.5 + Math.sin(a) * r * 0.7]} rotation={[i, i * 2, i * 3]} scale={k}><dodecahedronGeometry args={[0.7, 0]} /><meshStandardMaterial {...CONCRETE} color="#a19b90" flatShading /></mesh>;
      })}
    </group>
  );
}

const CAN = lathe([[0, 0], [0.24, 0.02], [0.32, 0.14], [0.34, 0.32], [0.28, 0.5], [0.16, 0.6], [0.14, 0.66], [0.17, 0.7], [0.15, 0.7], [0, 0.64]], 64);
const SPOUT = tube([[0.3, 0.18, 0], [0.5, 0.24, 0], [0.62, 0.46, 0], [0.8, 0.6, 0]], 0.036, 50);
const NECK = tube([[0, 0.66, 0], [-0.04, 0.88, 0], [0.04, 1.06, 0], [0.18, 1.12, 0]], 0.022, 50);
const LEG = tube([[0.2, 0.08, 0], [0.5, 0.2, 0], [0.52, -0.3, 0], [0.62, -0.82, 0]], 0.02, 60);
const STEM: [number, number, number][] = [[0, 0, 0], [0.01, 0.1, 0.01], [-0.01, 0.2, 0], [0.02, 0.28, 0.01]];

function TinGardener() {
  const body = useRef<Group>(null);
  const head = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = beat(clock.elapsedTime);
    if (body.current) { body.current.position.y = 1.32 + Math.sin(t * 0.9) * 0.018; body.current.rotation.z = Math.sin(t * 0.6) * 0.03; }
    // Looks at the seedling, then up at you.
    if (head.current) head.current.rotation.set(0, Math.sin(t * 0.35) * 0.5, -0.35 + 0.3 * Math.sin(t * 0.35 + 1));
  });
  return (
    <group>
      <Plinth size={[2.1, 0.5, 1.6]}><meshStandardMaterial {...CONCRETE} color="#6c675e" /></Plinth>
      <group ref={body} position={[-0.25, 1.32, 0]} rotation-y={-0.5}>
        <mesh geometry={CAN}><meshStandardMaterial {...COPPER} side={DoubleSide} /></mesh>
        <mesh geometry={SPOUT}><meshStandardMaterial {...COPPER} /></mesh>
        <mesh position={[0.84, 0.63, 0]} rotation-z={-0.95}><cylinderGeometry args={[0.1, 0.04, 0.08, 32]} /><meshStandardMaterial {...GOLD} /></mesh>
        <mesh position-y={0.32} rotation-x={Math.PI / 2}><torusGeometry args={[0.342, 0.012, 10, 64]} /><meshStandardMaterial {...GOLD} /></mesh>
        <mesh geometry={NECK}><meshStandardMaterial {...IRON} /></mesh>
        <group ref={head} position={[0.18, 1.12, 0]}>
          {/* One big lens under a tin lampshade. */}
          <mesh position={[0.08, 0, 0]} rotation-z={-Math.PI / 2} geometry={lathe([[0.03, -0.1], [0.07, -0.08], [0.13, 0.05], [0.15, 0.11], [0.135, 0.11], [0.05, -0.05]], 48)}><meshStandardMaterial {...COPPER} side={DoubleSide} /></mesh>
          <mesh position={[0.13, 0, 0]}><sphereGeometry args={[0.085, 32, 24]} /><meshPhysicalMaterial {...AMBER} color="#ffd890" emissive="#ffb648" emissiveIntensity={1.4} roughness={0.05} clearcoat={1} /></mesh>
        </group>
        {[0.6, 2.7, 4.8].map((a) => (
          <group key={a} rotation-y={a}>
            <mesh geometry={LEG}><meshStandardMaterial {...IRON} /></mesh>
            <mesh position={[0.52, 0.12, 0]}><sphereGeometry args={[0.045, 20, 16]} /><meshStandardMaterial {...GOLD} /></mesh>
            <mesh position={[0.62, -0.8, 0]}><cylinderGeometry args={[0.03, 0.08, 0.05, 20]} /><meshStandardMaterial {...IRON} /></mesh>
          </group>
        ))}
        {/* It keeps a little of everything it has watered. */}
        <group position={[-0.16, 0.62, 0]}><Leaves curve={[[-0.1, 0, -0.12], [0, 0.04, 0], [-0.1, 0, 0.12]]} count={14} size={0.17} color="#7fa04a" /></group>
      </group>
      <group position={[0.72, 0.5, 0.35]}>
        <mesh position-y={0.1} geometry={lathe([[0, -0.1], [0.12, -0.1], [0.17, 0.1], [0.19, 0.1], [0.19, 0.14], [0.15, 0.14], [0.14, 0.09], [0, 0.09]], 48)}><meshStandardMaterial {...MENDED} color="#c9785a" metalness={1} roughness={0.8} /></mesh>
        <group position-y={0.18}><mesh geometry={tube(STEM, 0.008, 24)}><meshStandardMaterial color="#6f9a3a" /></mesh><Leaves curve={STEM} count={5} size={0.12} color="#8dbb48" /></group>
      </group>
    </group>
  );
}

/** The monument for each exhibit in the Heroes wing: plinth at the origin, facing +z. */
export const HEROES: Record<string, () => ReactNode> = {
  "snow-queen": SnowQueen,
  "star-navigator": StarNavigator,
  "ink-and-lightning": InkAndLightning,
  "brothers-of-the-tide": BrothersOfTheTide,
  "wall-giant": WallGiant,
  "tin-gardener": TinGardener,
};
