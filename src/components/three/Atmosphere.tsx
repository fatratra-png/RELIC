"use client";
import { useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { EffectComposer, Bloom, N8AO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Color, ShaderMaterial, Vector3, type Mesh, type Points } from "three";
import { asset } from "@/lib/asset";
import { NOISE_GLSL, noiseUniforms } from "./noise";
import { Grade, LOOKS, MotionBlur } from "./lens";
import { reduced } from "./rig";
import { useLite } from "./Stage";

/** By default N8AO redraws the whole scene (mirrors included) to handle transparency; our glows and shafts do not need it. */
const skipTransparency = (pass: { autoDetectTransparency?: boolean } | null) => {
  if (pass) pass.autoDetectTransparency = false;
};

/** Turns the sky so the sunset stands just right of the building as you arrive. */
const SKY_TURN: [number, number, number] = [0, 1.15, 0];

/** Shared lens: image-based lighting, contact shading in corners and under objects, bloom on light sources, a vignette. */
export function Atmosphere({ env = 0.5, bloom = 0.5, vignette = 0.55, sky = false, look }: { look: keyof typeof LOOKS; env?: number; bloom?: number; vignette?: number; sky?: boolean }) {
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
        {lite || reduced() ? <></> : <MotionBlur />}
        <Bloom mipmapBlur luminanceThreshold={0.85} intensity={bloom} />
        <Vignette offset={0.3} darkness={vignette} />
        {/* Rolls bright light off to white instead of clipping it, then colours the print. */}
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
        <Grade look={LOOKS[look]} />
      </EffectComposer>
    </>
  );
}

/** Adds light and leaves alpha alone: raising it would show the outline of the mesh in the lens effects. */
const ADD_LIGHT = { blending: AdditiveBlending, premultipliedAlpha: true };

const DUST_VERTEX = /* glsl */ `
uniform float time;
uniform float size;
uniform vec3 area;
attribute float seed;
varying float vGlow;
${NOISE_GLSL}
void main() {
  // Each mote wanders on its own slow current and wraps round the room, so the air never empties.
  vec3 at = position * area;
  vec3 drift = vec3(vnoise(at * 0.3 + time * 0.05), vnoise(at * 0.3 + 7.0 - time * 0.04), vnoise(at * 0.3 + 13.0 + time * 0.03)) - 0.5;
  at += drift * 2.2;
  at.y = (fract((at.y - time * 0.035 * (0.4 + seed)) / area.y + 0.5) - 0.5) * area.y;
  vec4 eye = modelViewMatrix * vec4(at, 1.0);
  gl_Position = projectionMatrix * eye;
  gl_PointSize = clamp(size * (0.4 + seed) * projectionMatrix[1][1] * 260.0 / -eye.z, 1.0, 14.0);
  vGlow = (0.35 + 0.65 * seed) * (0.6 + 0.4 * sin(time * (0.5 + seed) + seed * 40.0)) * smoothstep(0.3, 1.5, -eye.z) * smoothstep(34.0, 10.0, -eye.z);
}`;
const DUST_FRAGMENT = /* glsl */ `
uniform vec3 color;
uniform float opacity;
varying float vGlow;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(color * opacity * vGlow * pow(max(1.0 - d, 0.0), 1.6), 0.0);
}`;

/** Dust hanging in the air of a room; still under reduced motion. `size` is a mote's width in metres. */
export function Dust({ count, area, position, color = "#ffe2b0", size = 0.026, opacity = 0.85 }: { count: number; area: [number, number, number]; position: [number, number, number]; color?: string; size?: number; opacity?: number }) {
  const points = useRef<Points<BufferGeometry, ShaderMaterial>>(null);
  const [x, y, z] = area;
  const [geometry, material] = useMemo(() => {
    // Golden-ratio steps scatter evenly and the same way every visit.
    const spread = (i: number, k: number) => ((i + 1) * k) % 1;
    const at = new Float32Array(count * 3), seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      at.set([spread(i, 0.8191725134) - 0.5, spread(i, 0.6710436067) - 0.5, spread(i, 0.5497004779) - 0.5], i * 3);
      seed[i] = spread(i, 0.6180339887);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(at, 3));
    g.setAttribute("seed", new BufferAttribute(seed, 1));
    const m = new ShaderMaterial({
      uniforms: { time: { value: 0 }, size: { value: size }, area: { value: new Vector3(x, y, z) }, color: { value: new Color(color) }, opacity: { value: opacity }, ...noiseUniforms() },
      vertexShader: DUST_VERTEX,
      fragmentShader: DUST_FRAGMENT,
      transparent: true,
      depthWrite: false,
      ...ADD_LIGHT,
    });
    return [g, m] as const;
  }, [count, x, y, z, color, size, opacity]);
  useFrame((_, dt) => {
    if (points.current && !reduced()) points.current.material.uniforms.time.value += dt;
  });
  // Positions are unit-sized until the shader spreads them, so three's own culling would hide them wrongly.
  return <points ref={points} position={position} geometry={geometry} material={material} frustumCulled={false} />;
}

/**
 * Volumetric light. A cone is a stretched cylinder one unit across, so every beam shares this march: step through
 * the lit air between the eye and the far wall of the cone, adding up how much dust each step crosses.
 */
const BEAM_VERTEX = /* glsl */ `
varying vec3 vP;
varying vec3 vEye;
varying vec3 vWorld;
void main() {
  vP = position;
  vEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
  vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;
const BEAM_FRAGMENT = /* glsl */ `
uniform float time;
uniform float taper;
uniform float power;
uniform vec3 color;
varying vec3 vP;
varying vec3 vEye;
varying vec3 vWorld;
${NOISE_GLSL}
const int STEPS = 14;
void main() {
  vec3 ray = vP - vEye;
  // Enter where the eye's ray first meets the unit cylinder around the cone; leave at the far wall being drawn.
  float a = dot(ray.xz, ray.xz), b = dot(vEye.xz, ray.xz), c = dot(vEye.xz, vEye.xz) - 1.0;
  float enter = clamp((-b - sqrt(max(b * b - a * c, 0.0))) / max(a, 1e-5), 0.0, 1.0);
  float stride = (1.0 - enter) / float(STEPS);
  // A different start per pixel turns banding into fine grain.
  float t = enter + stride * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.0058))));
  float lit = 0.0;
  for (int i = 0; i < STEPS; i++) {
    vec3 p = vEye + ray * t;
    float down = 0.5 - p.y;
    if (down > 0.0 && down < 1.0) {
      float r = length(p.xz) / mix(taper, 1.0, down);
      float dust = texture(noiseMap, mix(cameraPosition, vWorld, t) * vec3(0.09, 0.05, 0.09) + vec3(0.0, time * 0.008, time * 0.005)).g;
      lit += smoothstep(1.0, 0.25, r) * smoothstep(0.3, 0.7, dust) * (1.0 - down * down);
    }
    t += stride;
  }
  lit *= stride * length(vWorld - cameraPosition) * power;
  gl_FragColor = vec4(color * lit, 0.0);
}`;

type BeamMesh = Mesh<BufferGeometry, ShaderMaterial>;

/** A cone of lit air, `radius` wide at the bottom, standing on its base; `taper` is the top radius as a share of it. */
export function Beam({ radius, height, taper, power, color, ref, ...props }: Omit<ThreeElements["mesh"], "ref"> & { radius: number; height: number; taper: number; power: number; color: string; ref?: (m: BeamMesh | null) => void }) {
  const own = useRef<BeamMesh>(null);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { time: { value: 0 }, taper: { value: taper }, power: { value: power }, color: { value: new Color(color) }, ...noiseUniforms() },
        vertexShader: BEAM_VERTEX,
        fragmentShader: BEAM_FRAGMENT,
        // Drawn from the inside, so the beam survives the visitor walking into it.
        side: BackSide,
        depthWrite: false,
        transparent: true,
        ...ADD_LIGHT,
      }),
    [taper, power, color],
  );
  useFrame((_, dt) => {
    if (own.current && !reduced()) own.current.material.uniforms.time.value += dt;
  });
  return (
    <mesh {...props} ref={(m: BeamMesh | null) => { own.current = m; ref?.(m); }} material={material} scale={[radius, height, radius]}>
      <cylinderGeometry args={[taper, 1, 1, 40, 1]} />
    </mesh>
  );
}
