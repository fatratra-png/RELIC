"use client";
import { Suspense, useCallback, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { EXHIBITS, WINGS, byId, type Wing } from "@/data/exhibits";
import { Inspection } from "../Inspection";
import { Nav } from "../Nav";
import { SmoothScroll } from "../SmoothScroll";
import { Ambience } from "../Ambience";
import { CameraRig, moveTo, type Pose } from "./rig";
import { GalleryRoom, FramedWork } from "./Gallery";
import { VaultRoom, Artifact, MONUMENTS } from "./Vault";
import { Atmosphere } from "./Atmosphere";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const SPACING = 8;
const START = 5;

/** Exhibits alternate left/right along the aisle; index → world placement. */
export function slot(i: number, wing: Wing) {
  const side = i % 2 === 0 ? -1 : 1;
  const wall = wing === "internet" ? 5 : 3.2;
  return { side, x: side * wall, z: -i * SPACING };
}

/** Where the camera stands for a scroll position f (0…n-1, fractional). */
function aislePose(f: number, wing: Wing): Pose {
  const i = Math.round(f);
  const near = 1 - Math.min(1, Math.abs(f - i) * 2);
  const { side } = slot(i, wing);
  const z = START - f * SPACING - 1;
  return { px: 0, py: 1.7, pz: z, tx: side * 4 * near, ty: 1.6, tz: z - 5 };
}

function inspectPose(i: number, wing: Wing, monument: boolean): Pose {
  const { side, x, z } = slot(i, wing);
  if (monument) return { px: -side * 2.2, py: 1.9, pz: z + 1.2, tx: x, ty: 1.3, tz: z };
  return wing === "internet"
    ? { px: x - side * 3.1, py: 1.75, pz: z, tx: x, ty: 1.75, tz: z }
    : { px: x - side * 1.6, py: 1.75, pz: z + 1.6, tx: x, ty: 1.35, tz: z };
}

export function WingExperience({ wing }: { wing: Wing }) {
  const exhibits = EXHIBITS.filter((e) => e.wing === wing);
  const n = exhibits.length;
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const inspecting = useRef(false);
  const hovered = useRef<string | null>(null);
  const works = useMemo(() => EXHIBITS.filter((e) => e.wing === wing).map((exhibit, i) => ({ exhibit, ...slot(i, wing) })), [wing]);
  const [rig] = useState<Pose>(() => ({ ...aislePose(0, wing), pz: START + 6 }));
  const [active, setActive] = useState(0);
  const [started, setStarted] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const dark = wing === "forgotten";

  // GSAP owns the camera. Scroll sets a target pose; the tween glides there.
  useGSAP(
    () => {
      moveTo(rig, aislePose(0, wing), 2.4, "power3.out");
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const f = self.progress * (n - 1);
          progress.current = f;
          setActive(Math.round(f));
          setStarted(self.progress > 0.01);
          if (!inspecting.current) moveTo(rig, aislePose(f, wing), 0.9, "power2.out");
        },
      });
    },
    { scope: root },
  );

  const inspect = useCallback(
    (id: string) => {
      const i = exhibits.findIndex((e) => e.id === id);
      if (i < 0 || inspecting.current) return;
      inspecting.current = true;
      moveTo(rig, inspectPose(i, wing, MONUMENTS.has(exhibits[i].art)), 1.3).then(() => setOpenId(id));
    },
    [exhibits, rig, wing],
  );

  const close = useCallback(() => {
    setOpenId(null);
    moveTo(rig, aislePose(progress.current, wing), 1.2).then(() => (inspecting.current = false));
  }, [rig, wing]);

  const current = exhibits[active];
  const sectionStart = active === 0 || exhibits[active - 1].collection !== current.collection;

  return (
    <div ref={root} className={dark ? "bg-void text-sodium" : "bg-plaster text-graphite"} style={{ height: `${(n + 1) * 70}dvh` }}>
      <SmoothScroll />
      <Nav tone={dark ? "dark" : "light"} />
      <h1 className="sr-only">{WINGS[wing].name}</h1>

      <div className="fixed inset-0">
        <Canvas dpr={[1, 1.75]} camera={{ fov: 55, near: 0.1, far: 120 }}>
          <CameraRig rig={rig} />
          <Suspense fallback={null}>
          <Atmosphere env={dark ? 0.12 : 0.15} bloom={dark ? 0.8 : 0.25} vignette={dark ? 0.75 : 0.35} />
          {dark ? (
            <VaultRoom length={n * SPACING + 20} works={works} hovered={hovered}>
              {works.map((w) => (
                <Artifact key={w.exhibit.id} {...w} hovered={hovered} onInspect={inspect} />
              ))}
            </VaultRoom>
          ) : (
            <GalleryRoom length={n * SPACING + 20}>
              {exhibits.map((e, i) => (
                <FramedWork key={e.id} exhibit={e} {...slot(i, wing)} onInspect={inspect} />
              ))}
            </GalleryRoom>
          )}
          </Suspense>
        </Canvas>
      </div>

      {/* Framer Motion: wayfinding text that changes as you walk. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 px-5 pb-6 sm:px-10 sm:pb-10">
        <AnimatePresence mode="wait">
          {!started ? (
            <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.8, delay: 0.6 }}>
              <p className="font-display text-sm">{dark ? "Wing 02" : "Wing 01"}</p>
              <p aria-hidden className={`wide mt-2 text-[clamp(3rem,10vw,9rem)] font-black ${dark ? "text-[#ebe0c4]" : ""}`}>{WINGS[wing].name}</p>
              <p className="mt-4 max-w-[44ch] text-lg italic">{WINGS[wing].line} Scroll to walk the room; select a work to inspect it.</p>
            </motion.div>
          ) : (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className={`pointer-events-auto max-w-md p-5 sm:p-6 ${dark ? "border border-sodium/30 bg-void/80" : "bg-[#f7f7f3] shadow-[0_20px_40px_-24px_rgba(28,30,28,.5)]"}`}
            >
              {dark && sectionStart && <p className="mb-3 font-display text-sm text-[#ebe0c4]">{current.collection}</p>}
              <p className="font-mono text-xs opacity-70">{current.catalog}</p>
              <p className="mt-1 font-display text-2xl font-bold leading-tight">{current.title}</p>
              <p className="mt-1 text-sm opacity-75">{current.date}{dark ? "" : `, ${current.collection}`}</p>
              <button onClick={() => inspect(current.id)} className={`mt-4 px-4 py-2 font-display text-sm ${dark ? "bg-sodium text-void" : "bg-graphite text-plaster"}`}>
                Inspect {dark ? "the object" : "the work"}
              </button>
              <p className="mt-3 font-display text-xs opacity-60">{active + 1} of {n}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {dark && <Ambience />}
      <Inspection exhibit={openId ? byId(openId) ?? null : null} onClose={close} onSelect={setOpenId} />
    </div>
  );
}
