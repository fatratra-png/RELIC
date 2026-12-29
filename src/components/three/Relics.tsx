"use client";
import { useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, ExtrudeGeometry, LatheGeometry, MathUtils, PlaneGeometry, RingGeometry, Shape, TubeGeometry, Vector2, Vector3, type Group, type MeshStandardMaterial, type PointLight } from "three";
import { AMBER, EMBER, FROST, HAMMERED, LEATHER, MENDED, WOOD } from "./noise";
import { reduced } from "./rig";

export const GOLD = { ...HAMMERED, color: "#e0a94a", metalness: 1, roughness: 0.3 };
export const SILVER = { ...HAMMERED, color: "#c9ced2", metalness: 1, roughness: 0.32 };
export const COPPER = { ...HAMMERED, color: "#c8713f", metalness: 1, roughness: 0.34 };
export const IRON = { ...HAMMERED, color: "#55565a", metalness: 1, roughness: 0.5 };

export const lathe = (points: [number, number][], segments = 48) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), segments);
export const tube = (points: [number, number, number][], radius: number, segments = 64, closed = false) =>
  new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p)), closed), segments, radius, 10, closed);
/** Seconds since start, or a fixed good-looking moment when motion is reduced. */
export const beat = (elapsed: number) => (reduced() ? 1.2 : elapsed);

const TEAR = lathe([[0, -0.5], [0.13, -0.2], [0.16, 0.05], [0.1, 0.3], [0, 0.5]], 6).toNonIndexed();
TEAR.computeVertexNormals();

/** One family of dawn colours, from night-side teal to first rose. */
const DAWN = ["#1d6f78", "#2f8f8a", "#5fae9d", "#a9c3a8", "#e8c9a0", "#efac8f", "#e58a86", "#c56a86", "#7d5688"];

function DawnTears() {
  const all = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = beat(clock.elapsedTime);
    all.current?.children.forEach((c, i) => {
      const a = i * 0.698 + t * 0.16, r = i === 0 ? 0 : 0.26 + 0.09 * (i % 3);
      c.position.set(Math.cos(a) * r, 0.12 + ((i * 0.37) % 1) * 0.42 - 0.2 + Math.sin(t * 0.8 + i * 1.7) * 0.035, Math.sin(a) * r);
      c.rotation.set(Math.sin(t * 0.3 + i) * 0.25, t * 0.25 + i, Math.cos(t * 0.27 + i * 2) * 0.25);
    });
  });
  return (
    <group ref={all}>
      {DAWN.map((c, i) => (
        <mesh key={c} geometry={TEAR} scale={i === 0 ? 0.72 : 0.3 + ((i * 0.31) % 1) * 0.22}>
          <meshPhysicalMaterial {...FROST} color={c} emissive={c} emissiveIntensity={0.35} roughness={0.12} iridescence={1} iridescenceIOR={1.6} flatShading />
        </mesh>
      ))}
    </group>
  );
}

const LANTERN_BASE = lathe([[0, -0.42], [0.27, -0.42], [0.29, -0.38], [0.25, -0.33], [0.2, -0.31], [0.21, -0.27], [0, -0.27]]);
const LANTERN_CAP = lathe([[0.27, 0.2], [0.29, 0.22], [0.22, 0.29], [0.12, 0.34], [0.09, 0.42], [0.05, 0.45], [0, 0.46]]);
const LANTERN_BAR = tube([[0.2, -0.29, 0], [0.29, -0.14, 0], [0.31, 0, 0], [0.26, 0.21, 0]], 0.011, 24);

function ForgeHeart() {
  const coal = useRef<MeshStandardMaterial>(null);
  const light = useRef<PointLight>(null);
  useFrame(({ clock }) => {
    // Two quick beats and a rest: a pulse, not a sine wave.
    const t = (beat(clock.elapsedTime) * 0.8) % 1;
    const pulse = Math.exp(-(((t - 0.15) / 0.07) ** 2)) + 0.6 * Math.exp(-(((t - 0.38) / 0.09) ** 2));
    if (coal.current) coal.current.emissiveIntensity = 2.2 + 3.6 * pulse;
    if (light.current) light.current.intensity = 1.2 + 2.4 * pulse;
  });
  return (
    <group position-y={-0.29}>
      <mesh geometry={LANTERN_BASE}><meshStandardMaterial {...COPPER} /></mesh>
      <mesh geometry={LANTERN_CAP}><meshStandardMaterial {...COPPER} side={DoubleSide} /></mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} geometry={LANTERN_BAR} rotation-y={(i / 8) * Math.PI * 2}><meshStandardMaterial {...IRON} /></mesh>
      ))}
      <mesh position-y={0.56}><torusGeometry args={[0.1, 0.013, 12, 40]} /><meshStandardMaterial {...IRON} /></mesh>
      <mesh position-y={-0.06} scale={[1, 1.15, 0.92]}><icosahedronGeometry args={[0.16, 5]} /><meshStandardMaterial ref={coal} {...EMBER} color="#2a1c16" emissive="#ff7a18" /></mesh>
      <pointLight ref={light} position-y={-0.05} color="#ff7a30" distance={3} />
    </group>
  );
}

/** A face pressed out of a flat sheet: skull curve, brow, nose, lips, with the eyes cut through. */
function maskGeometry() {
  // Rings around the nose, so the rim is a true curve.
  const g = new RingGeometry(0.0001, 1, 260, 130);
  const p = g.attributes.position as BufferAttribute;
  const bump = (x: number, y: number, cx: number, cy: number, sx: number, sy: number) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
  const keep: boolean[] = [];
  for (let i = 0; i < p.count; i++) {
    const v = p.getY(i);
    // Narrower towards the chin.
    const u = p.getX(i) * (v > 0 ? 1 : 1 - 0.38 * v * v), m = Math.abs(u);
    const edge = Math.hypot(p.getX(i), v) ** 2.3;
    const eye = ((m - 0.42) / 0.2) ** 2 + ((v - 0.14 - 0.1 * (m - 0.42)) / 0.075) ** 2;
    keep[i] = eye > 1;
    const z =
      0.62 * Math.sqrt(Math.max(0, 1 - edge * 0.96)) +
      0.3 * bump(u, v, 0, -0.12, 0.1, 0.2) + 0.12 * bump(u, v, 0, 0.12, 0.07, 0.3) +
      0.09 * bump(m, v, 0.4, 0.33, 0.3, 0.06) - 0.13 * bump(m, v, 0.42, 0.13, 0.24, 0.13) +
      0.07 * bump(m, v, 0.52, -0.2, 0.2, 0.2) +
      0.09 * bump(u, v, 0, -0.44, 0.2, 0.045) + 0.08 * bump(u, v, 0, -0.56, 0.16, 0.05) - 0.05 * bump(u, v, 0, -0.5, 0.24, 0.018);
    p.setXYZ(i, u * 0.34, v * 0.46, z * 0.36);
  }
  const index = g.index!.array, kept: number[] = [];
  for (let i = 0; i < index.length; i += 3) if (keep[index[i]] && keep[index[i + 1]] && keep[index[i + 2]]) kept.push(index[i], index[i + 1], index[i + 2]);
  g.setIndex(kept);
  g.computeVertexNormals();
  return g;
}
const PRONG = lathe([[0.03, 0], [0.034, 0.03], [0.016, 0.09], [0.02, 0.11], [0, 0.26]], 8);

function NamelessMask() {
  const mask = useMemo(() => maskGeometry(), []);
  return (
    <group position={[0, -0.04, -0.08]}>
      <mesh geometry={mask}><meshPhysicalMaterial {...MENDED} color="#f3ede2" metalness={1} roughness={0.3} clearcoat={0.7} clearcoatRoughness={0.15} side={DoubleSide} /></mesh>
      {/* Seven places on the crown, six prongs. */}
      <mesh position={[0, 0.27, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.29, 0.022, 12, 48, Math.PI]} /><meshStandardMaterial {...GOLD} /></mesh>
      {[0, 1, 2, 3, 5, 6].map((i) => {
        const a = MathUtils.lerp(0.12, Math.PI - 0.12, i / 6);
        return <mesh key={i} geometry={PRONG} position={[Math.cos(a) * 0.29, 0.27, Math.sin(a) * 0.29]} rotation-z={-Math.cos(a) * 0.22} scale={1 + 0.4 * Math.sin(a)}><meshStandardMaterial {...GOLD} /></mesh>;
      })}
      <mesh position={[0, -0.42, 0.02]}><cylinderGeometry args={[0.014, 0.014, 0.54, 12]} /><meshStandardMaterial {...IRON} /></mesh>
    </group>
  );
}

const BOW: [number, number, number][] = [[0.16, 0.66, 0], [0.03, 0.6, 0.01], [-0.12, 0.42, 0.02], [-0.2, 0.2, -0.01], [-0.17, 0, 0], [-0.2, -0.2, 0.01], [-0.12, -0.42, -0.02], [0.03, -0.6, 0], [0.16, -0.66, 0]];
const BOW_LIMB = tube(BOW, 0.026, 120);
const BOW_VINE = (() => {
  const c = new CatmullRomCurve3(BOW.map((p) => new Vector3(...p)));
  return new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => {
    const t = i / 89, a = t * 44;
    return c.getPoint(t).add(new Vector3(Math.cos(a) * 0.032, 0, Math.sin(a) * 0.032));
  })), 360, 0.006, 6);
})();
/** A leaf folded along its spine, stem at the origin. */
const LEAF = (() => {
  const g = new PlaneGeometry(1, 1, 8, 12);
  const p = g.attributes.position as BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const v = p.getY(i) + 0.5, u = p.getX(i) * Math.sin(Math.PI * Math.sqrt(v)) * 0.55;
    p.setXYZ(i, u, v, Math.abs(u) * 0.5 - v * v * 0.3);
  }
  g.computeVertexNormals();
  return g;
})();

export function Leaves({ curve, count, size, color = "#6f9a3a" }: { curve: [number, number, number][]; count: number; size: number; color?: string }) {
  const spots = useMemo(() => {
    const c = new CatmullRomCurve3(curve.map((p) => new Vector3(...p)));
    return Array.from({ length: count }, (_, i) => ({ at: c.getPoint((i + 0.5) / count), turn: i * 2.4, lean: 0.7 + ((i * 0.37) % 1) * 0.8, k: size * (0.6 + ((i * 0.618) % 1) * 0.7) }));
  }, [curve, count, size]);
  const all = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = beat(clock.elapsedTime);
    all.current?.children.forEach((l, i) => { l.rotation.z = spots[i].lean + Math.sin(t * 1.3 + i * 1.9) * 0.09; });
  });
  return (
    <group ref={all}>
      {spots.map((s, i) => (
        <mesh key={i} geometry={LEAF} position={s.at} rotation={[0, s.turn, s.lean, "YXZ"]} scale={s.k}>
          <meshStandardMaterial {...LEATHER} color={color} emissive={color} emissiveIntensity={0.08} roughness={0.6} side={DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

const SpringBow = () => (
  <group rotation-z={-0.12}>
    <mesh geometry={BOW_LIMB}><meshStandardMaterial {...WOOD} color="#a9794a" roughness={0.75} /></mesh>
    <mesh geometry={BOW_VINE}><meshStandardMaterial {...WOOD} color="#6d7a3c" /></mesh>
    <mesh position={[0.16, 0, 0]}><cylinderGeometry args={[0.003, 0.003, 1.32, 6]} /><meshStandardMaterial color="#efe6cf" roughness={0.5} /></mesh>
    <mesh position={[-0.172, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 0.2, 20]} /><meshStandardMaterial {...LEATHER} color="#5a3620" /></mesh>
    <Leaves curve={BOW} count={26} size={0.13} />
  </group>
);

const RIBS = 13;
const FAN_RIB = (() => {
  const s = new Shape();
  s.moveTo(-0.012, 0); s.lineTo(0.012, 0); s.lineTo(0.05, 0.56); s.quadraticCurveTo(0.02, 0.66, 0, 0.7); s.quadraticCurveTo(-0.03, 0.64, -0.05, 0.56);
  const g = new ExtrudeGeometry(s, { depth: 0.006, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 });
  return g;
})();

function EmberFan() {
  const ribs = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = beat(clock.elapsedTime);
    // It breathes: never fully shut, never quite flat.
    const open = 1.15 + 0.22 * Math.sin(t * 0.7);
    ribs.current?.children.forEach((r, i) => {
      const u = (i / (RIBS - 1)) * 2 - 1;
      r.rotation.z = -u * open;
      const m = (r.children[1] as unknown as { material: MeshStandardMaterial }).material;
      m.emissiveIntensity = 2.6 + 1.6 * Math.sin(t * 1.4 + i * 0.7);
    });
  });
  return (
    <group position-y={-0.32} rotation-x={-0.08}>
      <group ref={ribs}>
        {Array.from({ length: RIBS }, (_, i) => (
          <group key={i} position-z={(i - RIBS / 2) * 0.008}>
            <mesh geometry={FAN_RIB}><meshStandardMaterial {...WOOD} color="#3a2a24" roughness={0.8} /></mesh>
            {/* Embers eat inwards from the rim. */}
            <mesh geometry={FAN_RIB} position={[0, 0.375, -0.001]} scale={[1.04, 0.47, 1.3]}><meshStandardMaterial {...EMBER} color="#241712" emissive="#ff741a" /></mesh>
          </group>
        ))}
      </group>
      <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[0.03, 0.03, 0.15, 24]} /><meshStandardMaterial {...GOLD} /></mesh>
      <pointLight position={[0, 0.5, 0.25]} color="#ff6a2a" intensity={1.2} distance={2.5} />
    </group>
  );
}

/** A flat blade with a cutting edge: extruded outline, wide bevel. */
const blade = (draw: (s: Shape) => void, depth: number, bevel: number) => {
  const s = new Shape();
  draw(s);
  const g = new ExtrudeGeometry(s, { depth, bevelSize: bevel, bevelThickness: bevel * 0.7, bevelSegments: 3, curveSegments: 32 });
  g.translate(0, 0, -depth / 2);
  return g;
};
const SPEAR_HEAD = blade((s) => {
  s.moveTo(0, -0.03); s.bezierCurveTo(0.12, 0.06, 0.12, 0.2, 0.02, 0.46); s.lineTo(0, 0.5); s.lineTo(-0.02, 0.46); s.bezierCurveTo(-0.12, 0.2, -0.12, 0.06, 0, -0.03);
}, 0.02, 0.02);

/** Cord wound round a shaft. */
export const wrap = (radius: number, height: number, turns: number, cord = 0.007) =>
  tube(Array.from({ length: turns * 12 }, (_, i) => [Math.cos(i * 0.5236) * radius, (i / (turns * 12) - 0.5) * height, Math.sin(i * 0.5236) * radius] as [number, number, number]), cord, turns * 20);
const SPEAR_WRAP = wrap(0.026, 0.2, 13);
const FEATHER = lathe([[0, 0], [0.012, -0.04], [0.016, -0.12], [0, -0.24]], 8);

function AmberSpear() {
  const tassels = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = beat(clock.elapsedTime);
    tassels.current?.children.forEach((f, i) => { f.rotation.z = Math.sin(t * 1.1 + i) * 0.14; f.rotation.x = Math.cos(t * 0.9 + i * 2) * 0.1; });
  });
  return (
    <group rotation-z={0.14} position-y={-0.02}>
      <mesh position-y={-0.1}><cylinderGeometry args={[0.02, 0.024, 0.9, 20]} /><meshStandardMaterial {...WOOD} color="#b08a5c" roughness={0.7} /></mesh>
      <mesh geometry={SPEAR_HEAD} position-y={0.38}><meshPhysicalMaterial {...AMBER} color="#e8901f" emissive="#d9620a" emissiveIntensity={1.1} roughness={0.12} clearcoat={1} clearcoatRoughness={0.06} /></mesh>
      <mesh geometry={SPEAR_WRAP} position-y={0.26}><meshStandardMaterial {...LEATHER} color="#6a3c20" /></mesh>
      <mesh position-y={0.375}><cylinderGeometry args={[0.022, 0.032, 0.05, 24]} /><meshStandardMaterial {...GOLD} /></mesh>
      <mesh position-y={-0.56}><coneGeometry args={[0.026, 0.09, 16]} /><meshStandardMaterial {...IRON} /></mesh>
      <group ref={tassels} position-y={0.17}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} geometry={FEATHER} position={[Math.cos(i * 1.57) * 0.032, 0, Math.sin(i * 1.57) * 0.032]}><meshStandardMaterial {...LEATHER} color={i % 2 ? "#a8431c" : "#d08a2e"} /></mesh>
        ))}
      </group>
      <pointLight position={[0, 0.6, 0.2]} color="#ffa040" intensity={0.8} distance={2} />
    </group>
  );
}

const SNATH: [number, number, number][] = [[0.1, -0.66, 0], [0.05, -0.35, 0], [0.09, -0.02, 0.01], [0.03, 0.3, 0], [0.05, 0.58, 0]];
const SNATH_WOOD = tube(SNATH, 0.022, 80);
const SCYTHE_BLADE = blade((s) => {
  s.moveTo(0.1, 0.03); s.bezierCurveTo(-0.16, 0.12, -0.5, 0.04, -0.7, -0.28); s.bezierCurveTo(-0.46, -0.08, -0.2, -0.07, 0.08, -0.07);
}, 0.012, 0.012);
const SHARD = new BufferGeometry().copy(TEAR).scale(0.5, 1, 0.5).translate(0, 0.5, 0);

const WinterScythe = () => (
  <group position={[0.12, 0, 0]}>
    <mesh geometry={SNATH_WOOD}><meshStandardMaterial {...WOOD} color="#8f8a80" roughness={0.85} /></mesh>
    <mesh geometry={SCYTHE_BLADE} position={[0.05, 0.57, 0]}><meshPhysicalMaterial {...FROST} color="#cfe8f5" emissive="#4f9cc4" emissiveIntensity={0.16} roughness={0.16} clearcoat={1} clearcoatRoughness={0.1} /></mesh>
    {/* Ice creeping down from the collar. */}
    {Array.from({ length: 11 }, (_, i) => (
      <mesh key={i} geometry={SHARD} position={[0.05, 0.56 - i * 0.025, 0]} rotation={[Math.cos(i * 2.4) * 1.9, i, Math.sin(i * 2.4) * 1.9]} scale={0.19 - i * 0.012}>
        <meshPhysicalMaterial {...FROST} color="#dff1fa" roughness={0.18} clearcoat={1} flatShading />
      </mesh>
    ))}
    <mesh position={[0.02, 0.08, 0.05]} rotation-x={1.3}><cylinderGeometry args={[0.013, 0.016, 0.15, 14]} /><meshStandardMaterial {...LEATHER} color="#3c3a3a" /></mesh>
  </group>
);

/** After the surviving pendants: a short stem, a broad head with sloping shoulders and a pointed foot. */
const AMULET = blade((s) => {
  s.moveTo(-0.065, 0.36); s.lineTo(0.065, 0.36); s.lineTo(0.085, 0.02);
  s.quadraticCurveTo(0.25, 0.03, 0.37, -0.04); s.lineTo(0.35, -0.24); s.quadraticCurveTo(0.16, -0.25, 0.0, -0.39);
  s.quadraticCurveTo(-0.16, -0.25, -0.35, -0.24); s.lineTo(-0.37, -0.04); s.quadraticCurveTo(-0.25, 0.03, -0.085, 0.02);
}, 0.05, 0.022);
/** Three gold strands plaited across the head. */
const PLAIT = [0, 1, 2].map((k) => tube(Array.from({ length: 40 }, (_, i) => {
  const t = i / 39, a = t * Math.PI * 6 + (k * Math.PI * 2) / 3;
  return [(t - 0.5) * 0.58, -0.12 + Math.sin(a) * 0.04 - 0.05 * (1 - Math.abs(t - 0.5) * 2) * 0.4, 0.052 + Math.cos(a) * 0.008] as [number, number, number];
}), 0.007, 160));
const STEM_PLAIT = [0, 1].map((k) => tube(Array.from({ length: 24 }, (_, i) => {
  const a = (i / 23) * Math.PI * 4 + k * Math.PI;
  return [Math.sin(a) * 0.035, 0.04 + (i / 23) * 0.27, 0.052 + Math.cos(a) * 0.006] as [number, number, number];
}), 0.006, 90));

const ThunderAmulet = () => (
  <group position-y={-0.02}>
    <mesh geometry={AMULET}><meshStandardMaterial {...SILVER} /></mesh>
    {[1, -1].map((s) => (
      <group key={s} rotation-y={s > 0 ? 0 : Math.PI}>
        {[...PLAIT, ...STEM_PLAIT].map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial {...GOLD} roughness={0.22} /></mesh>)}
        {Array.from({ length: 13 }, (_, i) => (
          <mesh key={i} position={[(i - 6) * 0.05, -0.035 - Math.abs(i - 6) * 0.002, 0.045]}><sphereGeometry args={[0.011, 12, 10]} /><meshStandardMaterial {...GOLD} /></mesh>
        ))}
      </group>
    ))}
    {/* Hung as it was worn: from a ring, on a chain. */}
    <mesh position-y={0.43}><torusGeometry args={[0.06, 0.016, 12, 36]} /><meshStandardMaterial {...SILVER} /></mesh>
    {Array.from({ length: 58 }, (_, i) => (
      <mesh key={i} position-y={0.52 + i * 0.058} rotation-y={(i % 2) * Math.PI / 2 + Math.PI / 2} scale={[0.75, 1.15, 1]}><torusGeometry args={[0.03, 0.008, 8, 20]} /><meshStandardMaterial {...IRON} /></mesh>
    ))}
  </group>
);

/** The piece for each exhibit in the Relics wing, about a metre across and centred on its origin. */
export const RELICS: Record<string, () => ReactNode> = {
  "dawn-tears": DawnTears,
  "forge-heart": ForgeHeart,
  "nameless-mask": NamelessMask,
  "spring-bow": SpringBow,
  "ember-fan": EmberFan,
  "amber-spear": AmberSpear,
  "winter-scythe": WinterScythe,
  "thunder-amulet": ThunderAmulet,
};

/** A small held star: a hot core in a wire cage. */
export const Beacon = ({ color, size }: { color: string; size: number }) => (
  <group>
    <mesh><sphereGeometry args={[size, 24, 18]} /><meshStandardMaterial color="#000" emissive={color} emissiveIntensity={6} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} rotation={[i * 1.05, i * 1.05, 0]}><torusGeometry args={[size * 1.9, size * 0.09, 8, 40]} /><meshStandardMaterial {...GOLD} /></mesh>)}
    <pointLight color={color} intensity={2} distance={3} />
  </group>
);
