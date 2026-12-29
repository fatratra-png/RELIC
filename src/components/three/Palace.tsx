"use client";
import { useMemo } from "react";
import { CanvasTexture, DoubleSide, ExtrudeGeometry, Path, Shape, SRGBColorSpace } from "three";
import { Floor } from "./Floor";
import { ASHLAR, MARBLE, SCREED, YARD_FLOOR } from "./noise";
import { Cloak, cast, gown } from "./Heroes";
import { Figure } from "./Figure";
import { GOLD, IRON, lathe } from "./Relics";

const STONE = "#d8c9ac";
const DOOR = { y: 4.6, r: 4 };

/** The front wall, thick as a vault's, with a round door cut through it and pointed windows either side. */
const WINDOWS = [-20.5, -15.5, -10.5, 10.5, 15.5, 20.5];
const lancet = (path: Shape | Path, x: number, y: number, w: number, h: number) => {
  path.moveTo(x - w, y); path.lineTo(x + w, y); path.lineTo(x + w, y + h);
  path.quadraticCurveTo(x + w, y + h + w * 1.3, x, y + h + w * 2.2);
  path.quadraticCurveTo(x - w, y + h + w * 1.3, x - w, y + h); path.lineTo(x - w, y);
  return path;
};
const WALL = (() => {
  const s = new Shape();
  s.moveTo(-26, 0); s.lineTo(26, 0); s.lineTo(26, 19); s.lineTo(8, 19); s.lineTo(0, 27); s.lineTo(-8, 19); s.lineTo(-26, 19); s.lineTo(-26, 0);
  const door = new Path();
  door.absarc(0, DOOR.y, DOOR.r, 0, Math.PI * 2, true);
  const rose = new Path();
  rose.absarc(0, 17.6, 2.6, 0, Math.PI * 2, true);
  s.holes.push(door, rose, ...WINDOWS.map((x) => lancet(new Path(), x, 5, 1.35, 6.5) as Path));
  return new ExtrudeGeometry(s, { depth: 3, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2, curveSegments: 64 });
})();
const TRIM = WINDOWS.map((x) => {
  const outer = lancet(new Shape(), x, 4.8, 1.62, 6.7) as Shape;
  outer.holes.push(lancet(new Path(), x, 5, 1.35, 6.5) as Path);
  return new ExtrudeGeometry(outer, { depth: 0.22, bevelSize: 0.05, bevelThickness: 0.05, curveSegments: 32 });
});
const PANE = new ExtrudeGeometry(lancet(new Shape(), 0, 0, 1.35, 6.5) as Shape, { depth: 0.02, bevelEnabled: false, curveSegments: 32 });

/** Stained glass: irregular cells of jewel colour held in lead, warmest at the heart. Each seed is another window. */
function useGlass(seed: number, w = 2.7, h = 9.5) {
  return useMemo(() => {
    const W = 256, H = 768, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const x = c.getContext("2d")!, img = x.createImageData(W, H);
    const rnd = (i: number) => { const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
    const hues = [[190, 42, 38], [224, 142, 38], [32, 96, 150], [38, 132, 98], [240, 206, 130], [104, 52, 126], [206, 88, 64]];
    const cells = Array.from({ length: 130 }, (_, i) => {
      const cx = rnd(i) * W, cy = rnd(i + 500) * H;
      // Colour runs in slanting bands, so a window reads as one picture and not as confetti.
      const band = Math.floor((cy / H) * 5 + (cx / W) * 1.6 + seed + rnd(i + 900) * 1.2) % hues.length;
      return { cx, cy, c: hues[band], k: 0.55 + rnd(i + 1300) * 0.6 };
    });
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      let a = 1e9, b = 1e9, best = cells[0];
      for (const s of cells) { const d = (s.cx - px) ** 2 + (s.cy - py) ** 2; if (d < a) { b = a; a = d; best = s; } else if (d < b) b = d; }
      const lead = Math.sqrt(b) - Math.sqrt(a) < 3.4 ? 0.03 : 1;
      const heart = 0.55 + 0.75 * Math.exp(-(((px - W / 2) / 110) ** 2) - ((py - H * 0.45) / 260) ** 2);
      const o = (py * W + px) * 4;
      for (let k = 0; k < 3; k++) img.data[o + k] = Math.min(255, best.c[k] * best.k * heart * lead);
      img.data[o + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    // Extruded shapes carry metres as UVs.
    t.repeat.set(1 / w, 1 / h);
    t.offset.set(0.5, w === h ? 0.5 : 0);
    return t;
  }, [seed, w, h]);
}

function Window({ x, i }: { x: number; i: number }) {
  const glass = useGlass(i + 1);
  return (
    <group>
      <mesh geometry={PANE} position={[x, 5, -0.9]}><meshStandardMaterial color="#111" roughness={0.25} emissive="#ffffff" emissiveMap={glass} emissiveIntensity={2.4} /></mesh>
      <mesh geometry={TRIM[i]} position-z={0.1}><meshStandardMaterial {...GOLD} /></mesh>
    </group>
  );
}

const ROOF = lathe([[0, 1], [0.05, 0.86], [0.2, 0.62], [0.52, 0.28], [1, 0.02], [1.06, 0], [1, -0.02]], 40);
const FINIAL = lathe([[0, 1.6], [0.05, 1.1], [0.16, 0.95], [0.2, 0.8], [0.12, 0.65], [0.05, 0.5], [0.1, 0]], 24);

function Tower({ x, z, r, h }: { x: number; z: number; r: number; h: number }) {
  const cap = r * 3.4;
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={h / 2}><cylinderGeometry args={[r, r * 1.08, h, 48]} /><meshStandardMaterial {...ASHLAR} color={STONE} /></mesh>
      <mesh position-y={h - 0.5}><cylinderGeometry args={[r * 1.22, r, 1.4, 48]} /><meshStandardMaterial {...ASHLAR} color="#cbbb9c" /></mesh>
      <mesh position-y={h * 0.66} rotation-x={Math.PI / 2}><torusGeometry args={[r * 1.04, 0.12, 10, 64]} /><meshStandardMaterial {...GOLD} /></mesh>
      <mesh geometry={ROOF} position-y={h + 0.2} scale={[r * 1.36, cap, r * 1.36]}><meshStandardMaterial {...GOLD} color="#c58f3c" /></mesh>
      <mesh geometry={FINIAL} position-y={h + cap - 0.3}><meshStandardMaterial {...GOLD} /></mesh>
      {/* Slits of lamplight, climbing with the stair inside. */}
      {[0, 1, 2, 3].map((i) => {
        const a = -0.6 + i * 0.4, y = h * (0.36 + i * 0.13);
        return <mesh key={i} position={[Math.sin(a) * r * 1.045, y, Math.cos(a) * r * 1.045]} rotation-y={a}><boxGeometry args={[0.32, 1.3, 0.1]} /><meshStandardMaterial color="#000" emissive="#ffbf66" emissiveIntensity={3} /></mesh>;
      })}
    </group>
  );
}

const RIM = lathe([[DOOR.r - 0.05, 0], [DOOR.r - 0.05, 0.5], [DOOR.r + 0.35, 0.62], [DOOR.r + 0.75, 0.4], [DOOR.r + 0.8, 0]], 96);

/** The leaf, swung open on its hinge: a disc a metre thick, ringed with bolts, with a spoked wheel at its centre. */
const VaultDoor = () => (
  <group position={[-DOOR.r - 0.7, DOOR.y, 1.3]} rotation-y={-1.95}>
    <group position-x={DOOR.r + 0.2}>
      <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[DOOR.r - 0.1, DOOR.r - 0.35, 0.9, 96]} /><meshStandardMaterial color="#6f7276" metalness={1} roughness={0.38} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position-z={s * 0.47} rotation-y={s < 0 ? Math.PI : 0}>
          {[3.3, 2.1].map((r) => <mesh key={r}><torusGeometry args={[r, 0.12, 12, 96]} /><meshStandardMaterial {...GOLD} /></mesh>)}
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return <mesh key={i} position={[Math.cos(a) * 2.7, Math.sin(a) * 2.7, 0.04]}><sphereGeometry args={[0.17, 20, 14]} /><meshStandardMaterial {...GOLD} /></mesh>;
          })}
          <mesh position-z={0.4}><torusGeometry args={[1.05, 0.09, 12, 64]} /><meshStandardMaterial {...GOLD} /></mesh>
          {[0, 1, 2, 3].map((i) => <mesh key={i} position-z={0.4} rotation-z={(i / 4) * Math.PI}><cylinderGeometry args={[0.06, 0.06, 2.7, 14]} /><meshStandardMaterial {...GOLD} /></mesh>)}
          <mesh position-z={0.25} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.24, 0.42, 0.5, 32]} /><meshStandardMaterial {...IRON} /></mesh>
        </group>
      ))}
      {/* Bolts, drawn back into the rim. */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + 0.26;
        return <mesh key={i} position={[Math.cos(a) * (DOOR.r - 0.1), Math.sin(a) * (DOOR.r - 0.1), 0]} rotation-z={a - Math.PI / 2}><cylinderGeometry args={[0.16, 0.16, 0.6, 20]} /><meshStandardMaterial {...GOLD} /></mesh>;
      })}
    </group>
  </group>
);

const guardianStone = cast(MARBLE, { color: "#b5a993", roughness: 0.9 });
const ROBE = gown([[0.46, 0], [0.4, 0.2], [0.3, 0.6], [0.2, 1.02], [0.16, 1.14]], 13, 0.12);
const LAMP = lathe([[0, -0.1], [0.06, -0.09], [0.1, 0], [0.06, 0.09], [0, 0.1]], 8);

/** Two colossal lamp-bearers, nine metres tall, keep the steps lit. */
const Guardian = ({ side }: { side: number }) => (
  <group position={[side * 8.2, 0, 5.2]} rotation-y={-side * 0.22}>
    <mesh position-y={1.1}><boxGeometry args={[4.4, 2.2, 4.4]} /><meshStandardMaterial {...ASHLAR} color="#c6b697" /></mesh>
    <mesh position-y={2.25}><boxGeometry args={[4.6, 0.16, 4.6]} /><meshStandardMaterial {...GOLD} /></mesh>
    <group position-y={2.3} scale={4.6}>
      <Figure model="hoodie" height={1.9} clip="Interact" at={0.5} material={guardianStone} hide={/Legs|Feet/} held={{
        WristR: <group position={[0, 0.16, 0.02]} rotation-x={Math.PI / 2}><mesh geometry={LAMP} scale={1.25}><meshStandardMaterial color="#000" emissive="#ffa63c" emissiveIntensity={2.2} /></mesh></group>,
      }} />
      <mesh geometry={ROBE}><meshStandardMaterial {...MARBLE} color="#b5a993" roughness={0.9} /></mesh>
      <Cloak position={[0, 1.46, 0]} length={1.45} flare={0.6} width={0.48} wind={0}><meshStandardMaterial {...MARBLE} color="#a99c84" roughness={0.9} side={DoubleSide} /></Cloak>
    </group>
    <pointLight position={[0, 9.4, 3.4]} color="#ffb45e" intensity={22} distance={16} />
  </group>
);

const ROSE = (() => { const s = new Shape(); s.absarc(0, 0, 2.6, 0, Math.PI * 2, false); return s; })();

function Rose() {
  const glass = useGlass(9, 5.2, 5.2);
  return (
    <group position={[0, 17.6, 0]}>
      <mesh position-z={-0.9}><shapeGeometry args={[ROSE, 48]} /><meshStandardMaterial color="#111" emissive="#ffffff" emissiveMap={glass} emissiveIntensity={2.4} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={`s${i}`} position-z={-0.7} rotation-z={(i / 6) * Math.PI}><boxGeometry args={[0.12, 5.2, 0.16]} /><meshStandardMaterial {...GOLD} /></mesh>)}
      {[2.65, 1.2].map((r) => <mesh key={r} position-z={r > 2 ? 0.15 : -0.7}><torusGeometry args={[r, r > 2 ? 0.18 : 0.09, 12, 80]} /><meshStandardMaterial {...GOLD} /></mesh>)}
    </group>
  );
}

/** RELIC from outside: half palace, half strongroom. */
export function Palace() {
  return (
    <group>
      <mesh geometry={WALL} position-z={-3}><meshStandardMaterial {...ASHLAR} color={STONE} /></mesh>
      {WINDOWS.map((x, i) => <Window key={x} x={x} i={i} />)}
      <Rose />
      {/* Buttresses between the windows, and gold courses tying the front together. */}
      {[-23.3, -18, -13, 13, 18, 23.3].map((x) => (
        <group key={x} position={[x, 0, 0.4]}>
          <mesh position-y={8}><boxGeometry args={[0.9, 16, 1.2]} /><meshStandardMaterial {...ASHLAR} color="#cbbb9c" /></mesh>
          <mesh geometry={FINIAL} position-y={16} scale={1.3}><meshStandardMaterial {...GOLD} /></mesh>
        </group>
      ))}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 17, 18.9, 0.15]}><boxGeometry args={[18, 0.35, 0.6]} /><meshStandardMaterial {...GOLD} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 4, 23.15, 0.15]} rotation-z={-s * Math.PI / 4}><boxGeometry args={[11.5, 0.35, 0.6]} /><meshStandardMaterial {...GOLD} /></mesh>)}
      <mesh geometry={RIM} position={[0, DOOR.y, 0.05]} rotation-x={Math.PI / 2}><meshStandardMaterial {...GOLD} side={DoubleSide} /></mesh>
      <VaultDoor />
      <Tower x={-26.5} z={-1} r={3} h={25} />
      <Tower x={26.5} z={-1} r={3} h={25} />
      <Tower x={-10} z={-9} r={2.5} h={33} />
      <Tower x={12} z={-14} r={3.2} h={39} />
      {/* The hall's dome, seen from the yard. */}
      <mesh position={[0, 21.8, -17]}><sphereGeometry args={[13.4, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial {...GOLD} color="#c58f3c" /></mesh>
      <Guardian side={-1} />
      <Guardian side={1} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.1 + i * 0.2, 3.4 - i * 0.9]}><boxGeometry args={[11 - i * 1.4, 0.2, 1.6]} /><meshStandardMaterial {...SCREED} color="#c8b999" /></mesh>
      ))}
      <Floor position={[0, 0.01, 30]} size={[220, 80]} surface={YARD_FLOOR} color="#77705f" shine={1.3} zone={[-1, 80]} />
    </group>
  );
}
