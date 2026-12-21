"use client";
import { Environment } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { asset } from "@/lib/asset";

/** Shared lens: image-based lighting from a CC0 museum HDRI, a soft bloom on light sources, and a vignette. */
export function Atmosphere({ env = 0.5, bloom = 0.5, vignette = 0.55 }: { env?: number; bloom?: number; vignette?: number }) {
  return (
    <>
      <Environment files={asset("/env/church_museum_1k.hdr")} environmentIntensity={env} />
      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur luminanceThreshold={0.85} intensity={bloom} />
        <Vignette offset={0.3} darkness={vignette} />
      </EffectComposer>
    </>
  );
}
