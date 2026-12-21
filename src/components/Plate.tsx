"use client";
import { useEffect, useRef } from "react";
import type { Exhibit } from "@/data/exhibits";
import { paintPlate } from "@/lib/paint";
import { asset } from "@/lib/asset";

/** The exhibit's artwork: a real photograph when the archive holds one, otherwise a painted plate. */
export function Plate({ exhibit, className }: { exhibit: Exhibit; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || exhibit.image) return;
    paintPlate(canvas, exhibit);
    // Repaint once webfonts arrive so lettering in the artwork uses them.
    document.fonts.ready.then(() => paintPlate(canvas, exhibit));
  }, [exhibit]);
  if (exhibit.image) {
    const contain = exhibit.image.fit === "contain";
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized
      <img
        src={asset(exhibit.image.src)}
        alt=""
        loading="lazy"
        className={`aspect-[4/5] w-full ${contain ? "bg-white object-contain p-[12%]" : "object-cover"} ${className ?? ""}`}
      />
    );
  }
  return <canvas ref={ref} aria-hidden className={`aspect-[4/5] w-full ${className ?? ""}`} />;
}
