"use client";
import { useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { Environment, Sparkles } from "@react-three/drei";
import { EffectComposer, Bloom, N8AO, Vignette } from "@react-three/postprocessing";
import { AdditiveBlending, DoubleSide, ShaderMaterial, type BufferGeometry, type Mesh, type ShaderMaterialParameters } from "three";
import { asset } from "@/lib/asset";
import { NOISE_GLSL, noiseUniforms } from "./noise";
import { reduced } from "./rig";
import { useLite } from "./Stage";

/** By default N8AO redraws the whole scene (mirrors included) to handle transparency; our glows and shafts do not need it. */
const skipTransparency = (pass: { autoDetectTransparency?: boolean } | null) => {
  if (pass) pass.autoDetectTransparency = false;
};

/** Turns the sky so the sunset stands just right of the building as you arrive. */
const SKY_TURN: [number, number, number] = [0, 1.15, 0];

/** Shared lens: image-based lighting, contact shading in corners and under objects, bloom on light sources, a vignette. */
export function Atmosphere({ env = 0.5, bloom = 0.5, vignette = 0.55, sky = false }: { env?: number; bloom?: number; vignette?: number; sky?: boolean }) {
  const lite = useLite();
  return (
    <>
      {sky ? (
        // The forecourt is lit by the sky you can see: overcast, with the last sun in a slit on the horizon.
        <Environment
          files={asset("/env/kloppenheim_01_puresky_1k.hdr")}
          background
          environmentIntensity={env}
          environmentRotation={SKY_TURN}
          backgroundIntensity={0.32}
          backgroundRotation={SKY_TURN}
        />
      ) : (
        <Environment files={asset("/env/church_museum_1k.hdr")} environmentIntensity={env} />
      )}
      <EffectComposer multisampling={lite ? 0 : 2}>
        {lite ? <></> : <N8AO halfRes depthAwareUpsampling aoRadius={1.8} distanceFalloff={0.7} intensity={4} quality="performance" ref={skipTransparency} />}
        <Bloom mipmapBlur luminanceThreshold={0.85} intensity={bloom} />
        <Vignette offset={0.3} darkness={vignette} />
      </EffectComposer>
    </>
  );
}

/** Dust hanging in the air of a room; still under reduced motion. */
export function Dust({ count, area, position, color = "#ffe2b0", size = 2, opacity = 0.6 }: { count: number; area: [number, number, number]; position: [number, number, number]; color?: string; size?: number; opacity?: number }) {
  return <Sparkles count={count} scale={area} position={position} color={color} size={size} opacity={opacity} noise={0.6} speed={reduced() ? 0 : 0.25} />;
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
