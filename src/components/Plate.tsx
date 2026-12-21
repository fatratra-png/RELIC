"use client";
import { useEffect, useRef } from "react";
import type { Exhibit } from "@/data/exhibits";
import { paintPlate } from "@/lib/paint";

/** The exhibit's artwork, painted on demand. Decorative: the title is always shown next to it. */
export function Plate({ exhibit, className }: { exhibit: Exhibit; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    paintPlate(canvas, exhibit);
    // Repaint once webfonts arrive so lettering in the artwork uses them.
    document.fonts.ready.then(() => paintPlate(canvas, exhibit));
  }, [exhibit]);
  return <canvas ref={ref} aria-hidden className={`aspect-[4/5] w-full ${className ?? ""}`} />;
}
