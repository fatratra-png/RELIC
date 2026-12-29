"use client";
import { useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { EffectComposer, Bloom, N8AO, Vignette } from "@react-three/postprocessing";
import { AdditiveBlending, BackSide, DoubleSide, ShaderMaterial, type BufferGeometry, type Mesh, type ShaderMaterialParameters } from "three";
import { asset } from "@/lib/asset";
import { NOISE_GLSL, noiseUniforms } from "./noise";
import { reduced } from "./rig";
import { useLite } from "./Stage";

/** Shared lens: image-based lighting, contact shading in corners and under objects, bloom on light sources, a vignette. */
export function Atmosphere({ env = 0.5, bloom = 0.5, vignette = 0.55 }: { env?: number; bloom?: number; vignette?: number }) {
  const lite = useLite();
  return (
    <>
      <Environment files={asset("/env/church_museum_1k.hdr")} environmentIntensity={env} />
      <EffectComposer multisampling={lite ? 0 : 2}>
        {lite ? <></> : <N8AO halfRes depthAwareUpsampling aoRadius={1.8} distanceFalloff={0.7} intensity={4} quality="performance" />}
        <Bloom mipmapBlur luminanceThreshold={0.85} intensity={bloom} />
        <Vignette offset={0.3} darkness={vignette} />
      </EffectComposer>
    </>
  );
}

const VERTEX = /* glsl */ `
varying vec3 vP;
varying vec3 vN;
varying vec3 vView;
void main() {
  vP = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalMatrix * normal;
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

/** A mesh drawn by a noise shader whose clock stands still under reduced motion. `body` and `params` must be module constants. */
function Drift({ body, params, ...props }: ThreeElements["mesh"] & { body: string; params: ShaderMaterialParameters }) {
  const mesh = useRef<Mesh<BufferGeometry, ShaderMaterial>>(null);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        ...params,
        uniforms: { time: { value: 0 }, ...noiseUniforms() },
        vertexShader: VERTEX,
        fragmentShader: `uniform float time;\nvarying vec3 vP;\nvarying vec3 vN;\nvarying vec3 vView;\n${NOISE_GLSL}\nvoid main() {${body}\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
      }),
    [body, params],
  );
  useFrame((_, dt) => {
    if (mesh.current && !reduced()) mesh.current.material.uniforms.time.value += dt;
  });
  return <mesh {...props} ref={mesh} material={material} />;
}

const SKY = /* glsl */ `
  vec3 d = normalize(vP);
  // Project onto a flat cloud deck so the banks converge at the horizon.
  vec2 deck = d.xz / max(d.y + 0.12, 0.05);
  vec3 p = vec3(deck * 0.9, 0.0) + vec3(time * 0.012, 0.0, time * 0.006);
  float warp = fbm(p + 3.0);
  float bank = fbm(p * 1.6 + warp * 2.2);
  float cover = smoothstep(0.36, 0.72, bank);
  vec3 col = mix(vec3(0.012, 0.015, 0.021), vec3(0.11, 0.12, 0.14), cover);
  // Last daylight under the clouds, low and behind the building.
  col += vec3(0.16, 0.12, 0.075) * exp(-max(d.y, 0.0) * 7.0) * (0.4 + warp);
  // The scene fog colour, so the horizon meets the ground without a seam.
  col = mix(vec3(0.007, 0.008, 0.0103), col, smoothstep(-0.02, 0.1, d.y));
  gl_FragColor = vec4(col, 1.0);`;
const SKY_PARAMS = { side: BackSide, depthWrite: false };

export function Sky() {
  return <Drift body={SKY} params={SKY_PARAMS}><sphereGeometry args={[140, 48, 24]} /></Drift>;
}

const SHAFT = /* glsl */ `
  float facing = abs(dot(normalize(vN), normalize(vView)));
  float dust = fbm(vP * vec3(0.7, 0.35, 0.7) + vec3(0.0, time * 0.09, time * 0.04));
  float a = smoothstep(0.3, 0.75, dust) * smoothstep(0.0, 0.7, facing) * mix(0.35, 1.0, smoothstep(-11.0, 11.0, vP.y));
  gl_FragColor = vec4(vec3(1.0, 0.9, 0.7) * a * 0.22, 1.0);`;
const SHAFT_PARAMS = { side: DoubleSide, depthWrite: false, transparent: true, blending: AdditiveBlending };

/** Daylight from the oculus, made visible by the dust drifting through it. */
export function Shaft(props: ThreeElements["mesh"]) {
  return <Drift {...props} body={SHAFT} params={SHAFT_PARAMS}><cylinderGeometry args={[2.6, 4.2, 22, 48, 1, true]} /></Drift>;
}
