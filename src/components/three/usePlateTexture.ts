"use client";
import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import type { Exhibit } from "@/data/exhibits";
import { paintPlate } from "@/lib/paint";
import { asset } from "@/lib/asset";

export function usePlateTexture(exhibit: Exhibit) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    paintPlate(canvas, exhibit);
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [exhibit]);

  useEffect(() => {
    let live = true;
    const repaint = (photo?: HTMLImageElement) => {
      if (!live) return;
      paintPlate(texture.image as HTMLCanvasElement, exhibit, photo);
      texture.needsUpdate = true;
    };
    if (exhibit.image) {
      const img = new Image();
      img.onload = () => repaint(img);
      img.src = asset(exhibit.image.src);
    } else document.fonts.ready.then(() => repaint());
    return () => {
      live = false;
      texture.dispose();
    };
  }, [texture, exhibit]);

  return texture;
}
