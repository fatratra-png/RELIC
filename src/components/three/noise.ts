import type { WebGLProgramParametersWithUniforms } from "three";

/**
 * The building's materials, grown from noise instead of photographed.
 * Everything is sampled in metres in world space, so adjoining slabs line up and nothing tiles or stretches.
 */
export const NOISE_GLSL = /* glsl */ `
float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
vec2 hash22(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy);
}
float vnoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), f.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), f.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
// How visible a feature of this many cycles per metre is when a pixel covers px metres: 0 before it can alias.
float seen(float freq, float px) { return 1.0 - smoothstep(0.25, 0.7, freq * px); }
// Fractal noise around 0.5; octaves too fine for the pixel fall back to their mean.
float fbm(vec3 p, float px) {
  float sum = 0.0, amp = 0.5, freq = 1.0;
  for (int i = 0; i < 5; i++) {
    sum += amp * mix(0.5, vnoise(p * freq + float(i) * 17.3), seen(freq, px));
    freq *= 2.03;
    amp *= 0.5;
  }
  return sum / 0.96875;
}
`;

/** Each body reads p (metres) and px (metres per pixel), and writes tint, rough, metal and height (metres). */
const BODIES = {
  // Board-marked concrete: every plank in the formwork left its own tone, a grout lip and air holes.
  concrete: /* glsl */ `
    float row = p.y / 0.32;
    float board = hash13(vec3(floor(row), floor((p.x + p.z) / 4.0 + hash13(vec3(floor(row), 3.0, 1.0))), 7.0));
    float edge = min(fract(row), 1.0 - fract(row)) * 0.32;
    float lip = (1.0 - smoothstep(0.0, 0.012 + px, edge)) * seen(3.0, px);
    float cloud = fbm(p * 0.45, px * 0.45);
    float streak = fbm(p * vec3(2.6, 0.12, 2.6), px * 2.6);
    float grain = fbm(p * vec3(5.0, 38.0, 5.0), px * 38.0);
    // Air holes: one bubble per 7 cm cell, sliced by the wall face, so most miss it.
    vec3 c = floor(p / 0.07);
    vec3 at = 0.3 + 0.4 * vec3(hash13(c), hash13(c + 11.0), hash13(c + 23.0));
    float radius = 0.2 * hash13(c + 37.0);
    float pit = (1.0 - smoothstep(radius * 0.6, radius + 0.02, length(fract(p / 0.07) - at))) * step(0.08, radius) * seen(40.0, px);
    tint = vec3(0.98, 0.9, 0.8) * (0.2 + 0.85 * cloud) * (0.88 + 0.2 * board * seen(3.0, px));
    tint *= mix(vec3(1.0), vec3(0.6, 0.57, 0.52), smoothstep(0.5, 0.75, streak));
    tint *= (0.92 + 0.16 * grain) * (1.0 - 0.6 * pit) * (1.0 - 0.16 * lip);
    rough = 0.82 + 0.18 * grain;
    height = 0.004 * grain + 0.002 * lip - 0.004 * pit;`,

  // Poured floor: power-float mottling, hairline cracks, and damp that never quite dried.
  screed: /* glsl */ `
    float cloud = fbm(p * 0.7, px * 0.7);
    float fine = fbm(p * 14.0, px * 14.0);
    float warp = fbm(p * 1.3 + 40.0, px * 1.3);
    float crack = (1.0 - smoothstep(0.0, 0.006 + px, abs(vnoise(p * 0.55 + warp * 1.4) - 0.5))) * seen(12.0, px)
      * smoothstep(0.54, 0.62, fbm(p * 0.4 + 23.0, px * 0.4));
    float damp = smoothstep(0.52, 0.64, fbm(p * 0.28 + 9.0, px * 0.28));
    tint = vec3(0.55 + 0.6 * cloud) * (0.88 + 0.24 * fine) * (1.0 - 0.5 * crack) * (1.0 - 0.45 * damp);
    rough = mix(0.62 + 0.3 * fine, 0.12 + 0.1 * cloud, damp);
    height = (0.003 * fine - 0.002 * crack) * (1.0 - 0.85 * damp);`,

  // Terrazzo: stone chips from a jittered cell grid, ground flat and polished.
  terrazzo: /* glsl */ `
    vec2 g = p.xz * 16.0;
    vec2 cell = floor(g);
    float d1 = 9.0, d2 = 9.0;
    vec2 id = cell;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 c = cell + vec2(x, y);
      float d = length(c + hash22(c) - g);
      if (d < d1) { d2 = d1; d1 = d; id = c; } else if (d < d2) { d2 = d; }
    }
    vec2 pick = hash22(id + 71.0);
    float chip = smoothstep(0.08, 0.14 + px * 16.0, d2 - d1 - 0.22 * pick.y) * step(0.3, pick.x);
    vec3 stone = pick.y < 0.55 ? vec3(1.12, 1.1, 1.05) : pick.y < 0.8 ? vec3(0.5, 0.5, 0.49) : vec3(0.86, 0.66, 0.4);
    float cloud = fbm(p * 0.6, px * 0.6);
    tint = mix(vec3(0.9), mix(vec3(0.82, 0.81, 0.78), stone, chip), seen(16.0, px)) * (0.86 + 0.28 * cloud);
    rough = 0.2 + 0.25 * cloud;
    height = 0.0;`,

  // Marble: veins are the zero-crossings of noise folded through itself.
  marble: /* glsl */ `
    vec3 w = vec3(fbm(p * 2.2, px * 2.2), fbm(p * 2.2 + 5.2, px * 2.2), fbm(p * 2.2 + 9.7, px * 2.2)) - 0.5;
    float vein = 1.0 - smoothstep(0.0, 0.05, abs(fbm(p * 1.7 + w * 3.0, px * 1.7) - 0.5));
    float hair = 1.0 - smoothstep(0.0, 0.025, abs(fbm(p * 4.5 + w * 4.0, px * 4.5) - 0.5));
    float cloud = fbm(p * 1.4 + w, px * 1.4);
    tint = vec3(0.75 + 0.45 * cloud) * mix(vec3(1.0), vec3(0.36, 0.37, 0.4), max(vein * 0.8, hair * 0.4));
    rough = 0.28 + 0.2 * cloud;
    height = 0.0;`,

  // Trowelled plaster: almost nothing, until light rakes across it.
  plaster: /* glsl */ `
    float cloud = fbm(p * 0.5, px * 0.5);
    float sweep = fbm(p * vec3(1.6, 4.0, 1.6) + cloud * 2.0, px * 4.0);
    float fine = fbm(p * 30.0, px * 30.0);
    tint = vec3(0.93 + 0.1 * cloud) * (0.96 + 0.08 * sweep);
    rough = 0.85 + 0.15 * fine;
    height = 0.006 * sweep + 0.0012 * fine;`,

  // Bronze: verdigris takes the metal in blooms.
  patina: /* glsl */ `
    float bloom = fbm(p * 2.4 + fbm(p * 5.0, px * 5.0) * 1.5, px * 2.4);
    float fine = fbm(p * 26.0, px * 26.0);
    float green = smoothstep(0.42, 0.56, bloom + (fine - 0.5) * 0.4);
    tint = mix(vec3(0.75 + 0.5 * fine), vec3(0.62, 1.25, 1.75), green);
    rough = mix(0.38 + 0.25 * fine, 0.92, green);
    metal = 1.0 - green;
    height = 0.002 * fine * green;`,
};

function grow(kind: keyof typeof BODIES) {
  // Patina rides on figures that move, so it is sampled on the body (still in metres) rather than in the room.
  const space = kind === "patina" ? "transformed * length(modelMatrix[0].xyz)" : "(modelMatrix * vec4(transformed, 1.0)).xyz";
  return {
    customProgramCacheKey: () => `relic-${kind}`,
    onBeforeCompile: (s: WebGLProgramParametersWithUniforms) => {
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vGrow;")
        .replace("#include <project_vertex>", `#include <project_vertex>\nvGrow = ${space};`);
      s.fragmentShader = s.fragmentShader
        .replace(
          "#include <common>",
          /* glsl */ `#include <common>
          varying vec3 vGrow;
          ${NOISE_GLSL}
          void grow(vec3 p, float px, out vec3 tint, out float rough, out float metal, out float height) {
            metal = 1.0;
            ${BODIES[kind]}
          }`,
        )
        .replace(
          "#include <color_fragment>",
          /* glsl */ `#include <color_fragment>
          vec3 gTint; float gRough, gMetal, gHeight;
          grow(vGrow, length(fwidth(vGrow)), gTint, gRough, gMetal, gHeight);
          diffuseColor.rgb *= gTint;`,
        )
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = roughness * gRough;")
        .replace("#include <metalnessmap_fragment>", "float metalnessFactor = metalness * gMetal;")
        // Same surface-gradient bump three uses for bumpMap, fed by the noise height.
        .replace(
          "#include <normal_fragment_maps>",
          /* glsl */ `
          vec3 gX = dFdx(-vViewPosition), gY = dFdy(-vViewPosition);
          vec3 gA = cross(gY, normal), gB = cross(normal, gX);
          float gDet = dot(gX, gA) * faceDirection;
          normal = normalize(abs(gDet) * normal - sign(gDet) * (dFdx(gHeight) * gA + dFdy(gHeight) * gB));`,
        );
    },
  };
}

/** Spread onto a standard material: <meshStandardMaterial {...CONCRETE} color="#8a8781" />. */
export const CONCRETE = grow("concrete");
export const SCREED = grow("screed");
export const TERRAZZO = grow("terrazzo");
export const MARBLE = grow("marble");
export const PLASTER = grow("plaster");
export const PATINA = grow("patina");
