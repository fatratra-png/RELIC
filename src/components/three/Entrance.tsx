"use client";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { BackSide, CanvasTexture, DoubleSide, SRGBColorSpace } from "three";
import { moveTo, type Pose } from "./rig";
import { Stage } from "./Stage";
import { Floor } from "./Floor";
import { Spot } from "./Spot";
import { Figure } from "./Figure";
import { Atmosphere, Beam, Dust } from "./Atmosphere";
import { CONCRETE, HALL_FLOOR, MARBLE, SCREED, YARD_FLOOR } from "./noise";
import { SmoothScroll } from "../SmoothScroll";
import { WINGS, type Wing } from "@/data/exhibits";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HALL_Z = -17;
const GATES: Record<Wing, { x: number; href: string }> = {
  internet: { x: -5, href: "/internet-age/" },
  forgotten: { x: 5, href: "/forgotten/" },
};

// Camera choreography for the walk in, one pose per scroll chapter.
const POSES: Pose[] = [
  { px: 0, py: 1.8, pz: 46, tx: 0, ty: 9, tz: 0 },
  { px: -6, py: 2.2, pz: 16, tx: 0, ty: 6, tz: 0 },
  { px: 0, py: 2, pz: -3, tx: 0, ty: 6, tz: -20 },
  { px: 0, py: 1.6, pz: -8, tx: 0, ty: 5.2, tz: -30 },
];

function Facade() {
  return (
    <group>
      {/* Two monolithic wings of wall leave a single tall slot: the only way in. */}
      <mesh position={[-15.75, 15, -2]}><boxGeometry args={[28.5, 30, 4]} /><meshStandardMaterial {...CONCRETE} color="#9a9a96" /></mesh>
      <mesh position={[15.75, 15, -2]}><boxGeometry args={[28.5, 30, 4]} /><meshStandardMaterial {...CONCRETE} color="#9a9a96" /></mesh>
      <mesh position={[0, 22, -2]}><boxGeometry args={[3, 16, 4]} /><meshStandardMaterial {...CONCRETE} color="#9a9a96" /></mesh>
      {/* Cantilevered roof slab. */}
      <mesh position={[0, 30.6, 3]}><boxGeometry args={[66, 1.2, 14]} /><meshStandardMaterial {...CONCRETE} color="#5f5c56" /></mesh>
      {/* Recessed fins, read as shadow lines in the low light. */}
      {Array.from({ length: 14 }, (_, i) => {
        const x = (i < 7 ? -1 : 1) * (5 + (i % 7) * 4);
        return <mesh key={i} position={[x, 13, 0.2]}><boxGeometry args={[0.5, 26, 0.6]} /><meshStandardMaterial {...CONCRETE} color="#6c6962" /></mesh>;
      })}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.15 + i * 0.3, 3.6 - i * 0.9]}><boxGeometry args={[18 - i * 3, 0.3, 1]} /><meshStandardMaterial {...SCREED} color="#8a877f" /></mesh>
      ))}
      {/* Light spilling from the hall through the slot. */}
      <mesh position={[0, 7, -0.05]}><planeGeometry args={[3, 14]} /><meshBasicMaterial color="#f3ead6" transparent opacity={0.35} /></mesh>
      <Floor position={[0, 0.01, 30]} size={[220, 80]} surface={YARD_FLOOR} color="#4a4a47" shine={1.3} zone={[-1, 80]} />
    </group>
  );
}

function useInscription() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const x = c.getContext("2d")!;
    x.strokeStyle = "#8c6d33";
    x.lineWidth = 4;
    x.beginPath(); x.arc(512, 512, 470, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.arc(512, 512, 380, 0, Math.PI * 2); x.stroke();
    x.fillStyle = "#b8975a";
    x.font = "600 46px Georgia, serif";
    x.textAlign = "center";
    const text = "WHAT THE CENTURY LEFT BEHIND, KEPT IN ONE PLACE   RELIC  MMLXVII   ";
    [...text].forEach((ch, i) => {
      x.save();
      x.translate(512, 512);
      x.rotate((i / text.length) * Math.PI * 2);
      x.fillText(ch, 0, -410);
      x.restore();
    });
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, []);
}

function Gate({ wing, hovered, onHover, onEnter }: { wing: Wing; hovered: boolean; onHover: (w: Wing | null) => void; onEnter: (w: Wing) => void }) {
  const { x } = GATES[wing];
  const light = wing === "internet";
  const frame = light ? "#e8e6df" : "#2b2a28";
  return (
    <group
      position={[x, 0, HALL_Z - 11.5]}
      onPointerOver={(e) => { e.stopPropagation(); onHover(wing); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { onHover(null); document.body.style.cursor = ""; }}
      onClick={(e) => { e.stopPropagation(); onEnter(wing); }}
    >
      <mesh position={[-2.1, 4, 0]}><boxGeometry args={[1, 8, 1.4]} /><meshStandardMaterial {...MARBLE} color={frame} /></mesh>
      <mesh position={[2.1, 4, 0]}><boxGeometry args={[1, 8, 1.4]} /><meshStandardMaterial {...MARBLE} color={frame} /></mesh>
      <mesh position={[0, 8.5, 0]}><boxGeometry args={[5.2, 1, 1.4]} /><meshStandardMaterial {...MARBLE} color={frame} /></mesh>
      {light ? (
        <>
          <mesh position={[0, 4, -0.3]}><planeGeometry args={[3.2, 8]} /><meshStandardMaterial color="#ffffff" emissive="#fbfaf4" emissiveIntensity={hovered ? 2.2 : 1.4} /></mesh>
          <pointLight position={[0, 4, 2]} intensity={hovered ? 40 : 22} color="#fffaf0" distance={14} />
        </>
      ) : (
        <>
          <mesh position={[0, 4, -0.3]}><planeGeometry args={[3.2, 8]} /><meshBasicMaterial color="#000" /></mesh>
          <mesh position={[0, 4, -0.25]}><planeGeometry args={[0.05, 7.4]} /><meshBasicMaterial color="#d9c9a3" transparent opacity={hovered ? 1 : 0.6} /></mesh>
          <Spot position={[0, 9, 3]} target={[0, 0, 0]} angle={0.3} penumbra={0.8} intensity={hovered ? 120 : 60} color="#ffd9a0" distance={14} />
        </>
      )}
    </group>
  );
}

function Hall({ hovered, onHover, onEnter }: { hovered: Wing | null; onHover: (w: Wing | null) => void; onEnter: (w: Wing) => void }) {
  const inscription = useInscription();
  return (
    <group>
      <mesh position={[0, 11, HALL_Z]}><cylinderGeometry args={[13, 13, 22, 48, 1, true]} /><meshStandardMaterial {...CONCRETE} color="#8d8c88" side={BackSide} /></mesh>
      {/* 20 bays; the first is left open, because it is the doorway. */}
      {Array.from({ length: 19 }, (_, i) => {
        const a = ((i + 1) / 20) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(a) * 12.6, 11, HALL_Z + Math.cos(a) * 12.6]} rotation-y={a}>
            <boxGeometry args={[0.8, 22, 0.6]} /><meshStandardMaterial {...CONCRETE} color="#5d5a55" />
          </mesh>
        );
      })}
      <Floor position={[0, 0.02, HALL_Z]} size={[26, 26]} surface={HALL_FLOOR} color="#55524d" shine={1.4} zone={[-40, 10]} />
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, HALL_Z]}><planeGeometry args={[9, 9]} /><meshStandardMaterial map={inscription} transparent emissiveMap={inscription} emissive="#b8975a" emissiveIntensity={0.55} roughness={0.35} polygonOffset polygonOffsetFactor={-2} /></mesh>
      {/* Ceiling with an oculus; the shaft is the hall's only daylight. */}
      <mesh rotation-x={Math.PI / 2} position={[0, 22, HALL_Z]}><ringGeometry args={[2.6, 13, 48]} /><meshStandardMaterial {...SCREED} color="#4e4b46" side={DoubleSide} /></mesh>
      <Beam position={[0, 11, HALL_Z]} radius={4.6} height={21.8} taper={0.56} power={0.075} color="#ffe6b8" />
      {/* What spills out of the door, across the steps. */}
      <Beam position={[0, 4.4, 3.5]} rotation-x={-1.05} radius={3.2} height={12} taper={0.3} power={0.03} color="#ffe2ae" />
      <Dust count={260} area={[7, 20, 7]} position={[0, 10.5, HALL_Z]} size={0.03} />
      <Dust count={160} area={[24, 10, 24]} position={[0, 5, HALL_Z]} opacity={0.3} />
      <Spot position={[0, 21.5, HALL_Z]} target={[0, 0, HALL_Z]} angle={0.28} penumbra={0.5} intensity={1400} distance={30} color="#fff1d6" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.04} shadow-radius={4} shadow-camera-near={2} />
      {/* The hall's centrepiece: the oldest lost era, standing in the only daylight. */}
      <mesh position={[0, 0.3, HALL_Z]}><cylinderGeometry args={[3.4, 3.6, 0.6, 48]} /><meshStandardMaterial {...MARBLE} color="#6b675f" /></mesh>
      <Figure model="trex" height={4.6} clip="TRex_Idle" play position={[0, 0.6, HALL_Z]} rotation-y={0.6} />
      <Gate wing="internet" hovered={hovered === "internet"} onHover={onHover} onEnter={onEnter} />
      <Gate wing="forgotten" hovered={hovered === "forgotten"} onHover={onHover} onEnter={onEnter} />
    </group>
  );
}

const CHAPTERS = [
  "In 2067 the early twenty-first century became history. RELIC keeps what it left behind: the jokes, the screens, the arguments, and the things nobody wrote down.",
  "Two wings open from the central hall. One is lit like a gallery. The other is kept in the dark, on purpose.",
];

export function Entrance() {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const [rig] = useState<Pose>(() => ({ ...POSES[0] }));
  const [hovered, setHovered] = useState<Wing | null>(null);
  const [leaving, setLeaving] = useState<Wing | null>(null);

  // GSAP owns the camera: a scrubbed timeline walks it through the door and into the hall.
  useGSAP(
    () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 1.2 },
        defaults: { ease: "none" },
      });
      POSES.slice(1).forEach((p) => tl.to(rig, { ...p, duration: 1 }));
    },
    { scope: root },
  );

  const enter = (wing: Wing) => {
    if (leaving) return;
    setLeaving(wing);
    ScrollTrigger.getAll().forEach((t) => t.disable(false));
    const { x } = GATES[wing];
    const z = HALL_Z - 11.5;
    moveTo(rig, { px: x, py: 3.6, pz: z + 1, tx: x, ty: 3.8, tz: z - 6 }, 1.6, "power2.in").then(() => router.push(GATES[wing].href));
  };

  return (
    <div ref={root} className="relative bg-void text-sodium">
      <SmoothScroll />
      <div className="fixed inset-0">
        <Stage rig={rig} fov={50} far={200}>
          <color attach="background" args={["#14161a"]} />
          <fog attach="fog" args={["#363a44", 30, 150]} />
          <hemisphereLight args={["#c9cfd8", "#1d1b18", 0.5]} />
          <directionalLight position={[-34, 34, 30]} intensity={2.2} color="#f0e4d2" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.12} shadow-radius={4}>
            <orthographicCamera attach="shadow-camera" args={[-42, 42, 42, -42, 1, 130]} />
          </directionalLight>
          <Atmosphere sky look="arrival" env={0.5} bloom={0.6} vignette={0.6} />
          <Facade />
          {/* Damp ash drifting over the forecourt. */}
          <Dust count={420} area={[70, 14, 44]} position={[0, 7, 26]} color="#d5dae4" size={0.05} opacity={0.4} />
          <Hall hovered={hovered} onHover={setHovered} onEnter={enter} />
        </Stage>
      </div>

      <section className="relative flex min-h-dvh flex-col justify-end px-5 pb-10 sm:px-10">
        <h1 className="wide text-[clamp(5rem,24vw,22rem)] font-black text-[#ebe6da]">RELIC</h1>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4 text-lg">
          <p className="italic">Museum of the Lost Era. Est. 2067.</p>
          <p className="font-display text-sm">Scroll to enter the building</p>
        </div>
      </section>

      {CHAPTERS.map((text) => (
        <section key={text} className="relative flex min-h-[130dvh] items-center px-5 sm:px-10">
          <p className="max-w-[30ch] text-[clamp(1.5rem,3vw,2.4rem)] leading-snug text-[#ebe6da] [text-shadow:0_2px_30px_#000]">{text}</p>
        </section>
      ))}

      <section className="relative flex min-h-dvh flex-col justify-end px-5 pb-12 sm:px-10" aria-label="Choose a wing">
        <div className="grid gap-6 sm:grid-cols-2">
          {(["internet", "forgotten"] as const).map((w) => (
            <button
              key={w}
              onClick={() => enter(w)}
              onMouseEnter={() => setHovered(w)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(w)}
              onBlur={() => setHovered(null)}
              className={`group p-5 text-left sm:px-7 sm:py-5 ${w === "internet" ? "bg-plaster text-graphite" : "border border-sodium/40 bg-void text-sodium sm:text-right"}`}
            >
              <span className="block font-display text-sm">{w === "internet" ? "Wing 01, left" : "Wing 02, right"}</span>
              <span className="wide mt-3 block text-[clamp(1.8rem,3.4vw,3rem)] font-extrabold">{WINGS[w].name}</span>
              <span className="mt-3 block italic">{WINGS[w].line}</span>
            </button>
          ))}
        </div>
        <p className="mt-6 text-center">
          Or search every record in the <Link href="/archive/" className="underline underline-offset-4">archive</Link>.
        </p>
      </section>

      {/* Framer Motion: the hand-off flash from the hall into the chosen wing. */}
      <AnimatePresence>
        {leaving && (
          <motion.div
            className={`fixed inset-0 z-50 ${leaving === "internet" ? "bg-plaster" : "bg-void"}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.1 }}
            aria-hidden
          />
        )}
      </AnimatePresence>
    </div>
  );
}
