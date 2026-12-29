import { Data3DTexture, DataUtils, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGFormat, type Matrix4, type Texture, type WebGLProgramParametersWithUniforms } from "three";

/**
 * Tiling noise, computed once: value noise over 16 cells (red) and three octaves over 8 cells (green).
 * One fetch replaces dozens of hashes per pixel, and the mipmaps fade detail to its mean before it can shimmer.
 */
function bakeNoise() {
  const SIZE = 64;
  const hash = (x: number, y: number, z: number, seed: number) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683) ^ Math.imul(seed, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1103515245);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // Every octave shares one lattice walk: cells per tile, then smooth interpolation between hashed corners.
  const octave = (x: number, y: number, z: number, cells: number, seed: number) => {
    const at = (v: number) => {
      const p = ((v + 0.5) / SIZE) * cells, i = Math.floor(p), t = p - i;
      return [i % cells, (i + 1) % cells, t * t * (3 - 2 * t)] as const;
    };
    const [x0, x1, u] = at(x), [y0, y1, v] = at(y), [z0, z1, w] = at(z);
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;
    const plane = (k: number) =>
      mix(mix(hash(x0, y0, k, seed), hash(x1, y0, k, seed), u), mix(hash(x0, y1, k, seed), hash(x1, y1, k, seed), u), v);
    return mix(plane(z0), plane(z1), w);
  };
  const data = new Uint16Array(SIZE ** 3 * 2);
  let i = 0;
  for (let z = 0; z < SIZE; z++) for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    data[i++] = DataUtils.toHalfFloat(octave(x, y, z, 16, 1));
    data[i++] = DataUtils.toHalfFloat((octave(x, y, z, 8, 2) * 4 + octave(x, y, z, 16, 3) * 2 + octave(x, y, z, 32, 4)) / 7);
  }
  const t = new Data3DTexture(data, SIZE, SIZE, SIZE);
  t.format = RGFormat;
  t.type = HalfFloatType;
  t.wrapS = t.wrapT = t.wrapR = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

let baked: Data3DTexture | undefined;
/** Uniforms every shader using NOISE_GLSL needs. Baked on first use, so nothing runs on the server. */
export const noiseUniforms = () => ({ noiseMap: { value: (baked ??= bakeNoise()) } });

/**
 * The building's materials, grown from noise instead of photographed.
 * Everything is sampled in metres in world space, so adjoining slabs line up and nothing tiles or stretches.
 */
export const NOISE_GLSL = /* glsl */ `
uniform mediump sampler3D noiseMap;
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
float vnoise(vec3 p) { return texture(noiseMap, p / 16.0).r; }
// How visible a feature of this many cycles per metre is when a pixel covers px metres: 0 before it can alias.
float seen(float freq, float px) { return 1.0 - smoothstep(0.25, 0.7, freq * px); }
// Fractal noise around 0.5, six octaves in two fetches.
float fbm(vec3 p) { return texture(noiseMap, p / 8.0).g * 0.88 + texture(noiseMap, p * 1.02 + 0.37).g * 0.12; }
`;

/** Each body reads p (metres) and px (metres per pixel), and writes tint, rough, metal and height (metres); glow scales emissive light. */
const BODIES = {
  // Board-marked concrete: every plank in the formwork left its own tone, a grout lip and air holes.
  concrete: /* glsl */ `
    float row = p.y / 0.32;
    float board = hash13(vec3(floor(row), floor((p.x + p.z) / 4.0 + hash13(vec3(floor(row), 3.0, 1.0))), 7.0));
    float edge = min(fract(row), 1.0 - fract(row)) * 0.32;
    float lip = (1.0 - smoothstep(0.0, 0.012 + px, edge)) * seen(3.0, px);
    float cloud = fbm(p * 0.45);
    float streak = fbm(p * vec3(2.6, 0.12, 2.6));
    float grain = fbm(p * vec3(5.0, 16.0, 5.0));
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
    float cloud = fbm(p * 0.7);
    float fine = fbm(p * 14.0);
    float warp = fbm(p * 1.3 + 40.0);
    float crack = (1.0 - smoothstep(0.0, 0.006 + px, abs(vnoise(p * 0.55 + warp * 1.4) - 0.5))) * seen(12.0, px)
      * smoothstep(0.54, 0.62, fbm(p * 0.4 + 23.0));
    float damp = smoothstep(0.52, 0.64, fbm(p * 0.28 + 9.0));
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
    float cloud = fbm(p * 0.6);
    tint = mix(vec3(0.9), mix(vec3(0.82, 0.81, 0.78), stone, chip), seen(16.0, px)) * (0.86 + 0.28 * cloud);
    rough = 0.2 + 0.25 * cloud;
    height = 0.0;`,

  // Marble: veins are the zero-crossings of noise folded through itself.
  marble: /* glsl */ `
    vec3 w = vec3(fbm(p * 2.2), fbm(p * 2.2 + 5.2), fbm(p * 2.2 + 9.7)) - 0.5;
    float vein = 1.0 - smoothstep(0.0, 0.05, abs(fbm(p * 1.7 + w * 3.0) - 0.5));
    float hair = 1.0 - smoothstep(0.0, 0.025, abs(fbm(p * 4.5 + w * 4.0) - 0.5));
    float cloud = fbm(p * 1.4 + w);
    tint = vec3(0.75 + 0.45 * cloud) * mix(vec3(1.0), vec3(0.36, 0.37, 0.4), max(vein * 0.8, hair * 0.4));
    rough = 0.28 + 0.2 * cloud;
    height = 0.0;`,

  // Trowelled plaster: almost nothing, until light rakes across it.
  plaster: /* glsl */ `
    float cloud = fbm(p * 0.5);
    float sweep = fbm(p * vec3(1.6, 4.0, 1.6) + cloud * 2.0);
    float fine = fbm(p * 30.0);
    tint = vec3(0.93 + 0.1 * cloud) * (0.96 + 0.08 * sweep);
    rough = 0.85 + 0.15 * fine;
    height = 0.006 * sweep + 0.0012 * fine;`,

  // Bronze: verdigris takes the metal in blooms.
  patina: /* glsl */ `
    float bloom = fbm(p * 2.4 + fbm(p * 5.0) * 1.5);
    float fine = fbm(p * 26.0);
    float green = smoothstep(0.42, 0.56, bloom + (fine - 0.5) * 0.4);
    tint = mix(vec3(0.75 + 0.5 * fine), vec3(0.62, 1.25, 1.75), green);
    rough = mix(0.38 + 0.25 * fine, 0.92, green);
    metal = 1.0 - green;
    height = 0.002 * fine * green;`,

  // Handled metal and lacquer: mirror-bright where it was wiped, dull where fingers and cloth left a film.
  polish: /* glsl */ `
    float film = fbm(p * 7.0);
    float wipe = fbm(p * vec3(60.0, 6.0, 60.0));
    tint = vec3(0.94 + 0.1 * film);
    rough = 0.35 + 1.5 * smoothstep(0.42, 0.7, film) + 0.5 * wipe;
    height = 0.0;`,

  // Rubber: swallows light. Studded, dusty, and never shiny.
  rubber: /* glsl */ `
    vec2 stud = fract(p.xz * 22.0) - 0.5;
    float up = (1.0 - smoothstep(0.26, 0.34 + px * 22.0, length(stud))) * seen(22.0, px);
    float dust = fbm(p * 9.0);
    tint = vec3(0.8 + 0.5 * dust) * (0.85 + 0.25 * up);
    rough = 1.0;
    height = 0.003 * up;`,

  // Dressed limestone: big blocks laid in courses, soft edges, rain-washed under every joint.
  ashlar: /* glsl */ `
    float course = p.y / 0.9;
    float shift = hash13(vec3(floor(course), 2.0, 5.0));
    float along = (p.x + p.z) / 1.9 + shift;
    float block = hash13(vec3(floor(course), floor(along), 9.0));
    float joint = min(min(fract(course), 1.0 - fract(course)) * 0.9, min(fract(along), 1.0 - fract(along)) * 1.9);
    float groove = (1.0 - smoothstep(0.012, 0.03 + px, joint)) * seen(1.0, px);
    float cloud = fbm(p * 0.6);
    float fine = fbm(p * 9.0);
    float rain = smoothstep(0.5, 0.75, fbm(p * vec3(1.8, 0.1, 1.8)));
    tint = mix(vec3(1.0, 0.95, 0.86), vec3(0.93, 0.87, 0.77), block) * (0.72 + 0.42 * cloud) * (0.92 + 0.16 * fine);
    tint *= (1.0 - 0.5 * groove) * (1.0 - 0.22 * rain);
    rough = 0.78 + 0.2 * fine;
    height = 0.004 * fine - 0.012 * groove;`,

  // Metal beaten by hand: overlapping hammer faces, tarnish in the hollows, bright worn ridges, a few long scratches.
  hammered: /* glsl */ `
    vec3 g = p * 26.0;
    vec3 cell = floor(g);
    float d = 9.0;
    for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec3 c = cell + vec3(x, y, z);
      d = min(d, length(c + 0.2 + 0.6 * vec3(hash13(c), hash13(c + 17.0), hash13(c + 31.0)) - g));
    }
    float dent = smoothstep(0.0, 0.75, d);
    float tarnish = smoothstep(0.42, 0.62, fbm(p * 5.0));
    float scratch = smoothstep(0.7, 0.8, fbm(p * vec3(70.0, 5.0, 70.0))) * seen(70.0, px);
    tint = vec3(0.7 + 0.45 * dent) * mix(vec3(1.0), vec3(0.42, 0.38, 0.36), tarnish * 0.75) + 0.25 * scratch;
    rough = mix(0.75, 1.5, tarnish) - 0.25 * scratch;
    height = 0.006 * dent * seen(26.0, px) - 0.001 * scratch;`,

  // Leather: pebbled grain, creases, and a shine where hands have been.
  leather: /* glsl */ `
    float grain = fbm(p * 34.0);
    float crease = 1.0 - smoothstep(0.0, 0.03, abs(fbm(p * 6.0) - 0.5));
    float worn = smoothstep(0.5, 0.68, fbm(p * 3.0 + 8.0));
    tint = vec3(0.7 + 0.5 * grain) * (1.0 - 0.45 * crease) * mix(vec3(1.0), vec3(1.6, 1.4, 1.2), worn * 0.5);
    rough = mix(1.0, 0.55, worn);
    height = 0.004 * grain - 0.003 * crease;`,

  // Woven cloth: warp over weft, slubs in the thread, faded in patches.
  cloth: /* glsl */ `
    vec2 q = vec2(p.x + p.z * 0.6, p.y) * 130.0;
    float over = step(0.5, fract((floor(q.x) + floor(q.y)) * 0.5));
    vec2 f = abs(fract(q) - 0.5);
    float thread = mix(1.0 - 1.6 * f.x, 1.0 - 1.6 * f.y, over) * seen(130.0, px) + 0.6 * (1.0 - seen(130.0, px));
    float slub = fbm(p * vec3(90.0, 9.0, 90.0));
    float fade = fbm(p * 1.6);
    tint = vec3(0.55 + 0.45 * thread) * (0.8 + 0.4 * slub) * (0.75 + 0.5 * fade);
    rough = 1.0;
    height = 0.0016 * thread + 0.002 * slub;`,

  // Wood: rings bent around the heart of the branch, open pores along it.
  wood: /* glsl */ `
    float bend = fbm(p * vec3(3.0, 0.8, 3.0));
    float ring = 0.5 + 0.5 * sin((length(p.xz) * 60.0 + bend * 24.0));
    float pore = smoothstep(0.55, 0.7, fbm(p * vec3(60.0, 4.0, 60.0)));
    tint = mix(vec3(1.2, 1.08, 0.92), vec3(0.62, 0.5, 0.4), ring * 0.6) * (1.0 - 0.45 * pore) * (0.75 + 0.5 * bend);
    rough = 0.7 + 0.3 * pore;
    height = 0.003 * ring - 0.003 * pore;`,

  // Frost: clear ice below, feathered rime above.
  frost: /* glsl */ `
    vec3 w = vec3(fbm(p * 5.0), fbm(p * 5.0 + 4.0), fbm(p * 5.0 + 9.0)) - 0.5;
    float feather = 1.0 - smoothstep(0.0, 0.09, abs(fbm(p * vec3(14.0, 7.0, 14.0) + w * 5.0) - 0.5));
    float rime = smoothstep(0.4, 0.62, fbm(p * 4.0 + w * 2.0));
    float crack = 1.0 - smoothstep(0.0, 0.02, abs(fbm(p * 2.6 + w * 3.0) - 0.5));
    tint = mix(vec3(0.55, 0.8, 1.0), vec3(1.15), max(rime * 0.7, feather * 0.55)) + 0.5 * crack;
    rough = mix(0.35, 1.6, max(rime, feather * 0.6));
    height = 0.003 * feather + 0.002 * rime;`,

  // Porcelain broken once and mended with gold: crazed glaze, bright seams standing proud.
  mended: /* glsl */ `
    vec3 g = p * 4.6 + (vec3(fbm(p * 3.0), fbm(p * 3.0 + 3.0), fbm(p * 3.0 + 7.0)) - 0.5) * 1.6;
    vec3 cell = floor(g);
    float d1 = 9.0, d2 = 9.0;
    for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec3 c = cell + vec3(x, y, z);
      float d = length(c + vec3(hash13(c), hash13(c + 17.0), hash13(c + 31.0)) - g);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
    }
    float seam = 1.0 - smoothstep(0.03, 0.05 + px * 4.6, d2 - d1);
    float craze = (1.0 - smoothstep(0.0, 0.03, abs(fbm(p * 13.0) - 0.5))) * seen(30.0, px);
    tint = mix(vec3(0.96 - 0.16 * craze) * (0.9 + 0.16 * fbm(p * 2.0)), vec3(1.0, 0.66, 0.24), seam);
    rough = mix(0.5 + 0.4 * craze, 0.9, seam);
    metal = seam;
    height = 0.005 * seam;`,

  // A banked fire: ash crust over cracks that still glow.
  ember: /* glsl */ `
    float crust = fbm(p * 9.0);
    float crack = 1.0 - smoothstep(0.0, 0.11, abs(fbm(p * 5.0 + crust) - 0.5));
    float ash = smoothstep(0.5, 0.65, fbm(p * 16.0));
    tint = mix(vec3(0.75), vec3(2.2), ash);
    rough = 1.0;
    glow = crack * crack * (0.35 + 1.3 * crust);
    height = 0.006 * crust - 0.006 * crack;`,

  // Amber: depth faked by clouds and bubbles that sit at different densities.
  amber: /* glsl */ `
    float cloud = fbm(p * 5.0);
    float swirl = 1.0 - smoothstep(0.0, 0.08, abs(fbm(p * vec3(4.0, 9.0, 4.0) + cloud * 2.0) - 0.5));
    float fleck = smoothstep(0.68, 0.74, fbm(p * 24.0));
    tint = mix(vec3(0.55, 0.38, 0.3), vec3(1.35, 1.2, 1.0), cloud) * (1.0 - 0.75 * fleck) + 0.25 * swirl;
    rough = 0.6 + 0.8 * fleck;
    glow = 0.25 + cloud * cloud * 1.6;
    height = 0.0;`,
};

/** Set in the architecture, so sampled in the room. Everything else may move and is sampled on the body, still in metres. */
const FIXED = new Set<string>(["concrete", "screed", "terrazzo", "marble", "plaster", "ashlar"]);

/**
 * Who has crossed each floor. `line` is the x a walker keeps at depth z, so every trail leads somewhere real;
 * `wheels` is the same for a vehicle. Exhibits stand every 8 m on alternating sides, hence the PI / 8 weave.
 */
const TRAILS = {
  // Forecourt: visitors converge on the door, a lorry swings off to the service side.
  yard: {
    walkers: 4, depth: 0.028, stain: 0.7, damp: 0.12, wear: 0,
    line: "(w - 1.5) * 2.2 * smoothstep(0.0, 34.0, z) + (vnoise(vec3(z * 0.22, w * 7.0, 1.0)) - 0.5) * 1.1",
    wheels: { gauge: 1.8, width: 0.26, line: "11.0 - 0.006 * z * z" },
  },
  // Hall: in through the door, round the plinth, out by one gate or the other.
  hall: {
    walkers: 2, depth: 0.008, stain: 0.7, damp: 0.6, wear: 0.4,
    line: "(w * 2.0 - 1.0) * mix(5.3, 0.45, smoothstep(-13.5, -5.0, z)) + (vnoise(vec3(z * 0.4, w * 7.0, 2.0)) - 0.5) * 0.3",
  },
  // Gallery: one visitor stops at every work, another walks straight back out.
  gallery: {
    walkers: 2, depth: 0.008, stain: 0.78, damp: 0.6, wear: 0.3,
    line: "(w < 0.5 ? -2.6 * cos(z * PI / 8.0) : -0.95) + (vnoise(vec3(z * 0.3, w * 7.0, 3.0)) - 0.5) * 0.3",
  },
  // Vault: the same visit, pressed into dust, with the archive trolley alongside.
  vault: {
    walkers: 2, depth: 0.022, stain: 0.78, damp: 0.35, wear: 0,
    line: "(w < 0.5 ? -1.6 * cos(z * PI / 8.0) : -0.95) + (vnoise(vec3(z * 0.3, w * 7.0, 4.0)) - 0.5) * 0.4",
    wheels: { gauge: 0.6, width: 0.07, line: "0.55 + (vnoise(vec3(z * 0.12, 5.0, 5.0)) - 0.5) * 0.9" },
  },
} satisfies Record<string, Trail>;

type Trail = {
  walkers: number;
  /** Metres pressed into the floor. */
  depth: number;
  /** How much a mark darkens the floor, and the roughness it leaves behind. */
  stain: number;
  damp: number;
  /** How much the whole route is polished and darkened by traffic. */
  wear: number;
  line: string;
  wheels?: { gauge: number; width: number; line: string };
};

const trackGLSL = ({ walkers, depth, line, wheels }: Trail) => /* glsl */ `
float line(float z, float w) { return ${line}; }
// A shoe sole centred on q, toe towards +y: x is how far it is pressed, y the lip of floor pushed up around it.
vec2 sole(vec2 q, float px) {
  float e = min(length((q - vec2(0.0, 0.055)) / vec2(0.052, 0.095)), length((q + vec2(0.0, 0.1)) / vec2(0.038, 0.048)));
  float soft = 0.12 + px * 12.0;
  float press = 1.0 - smoothstep(1.0 - soft, 1.0 + soft, e);
  float lip = smoothstep(0.95, 1.15, e) * (1.0 - smoothstep(1.15, 1.6, e));
  float tread = 0.5 + 0.5 * sin(q.y * 340.0) * seen(54.0, px);
  return vec2(press * (0.7 + 0.3 * tread), lip);
}
// Height (metres) and mark (0-1) left at floor position p.
vec2 track(vec2 p, float px) {
  float press = 0.0, lip = 0.0;
  for (int i = 0; i < ${walkers}; i++) {
    float w = float(i);
    float n = floor(p.y / 0.62);
    vec2 r = hash22(vec2(n, w * 13.0 + 5.0));
    float z = (n + 0.5) * 0.62 + (r.x - 0.5) * 0.1;
    vec2 along = normalize(vec2(line(z - 0.1, w) - line(z + 0.1, w), -0.2));
    if (i == 1) along = -along;
    vec2 across = vec2(-along.y, along.x);
    vec2 d = p - vec2(line(z, w), z) - across * (mod(n, 2.0) * 2.0 - 1.0) * 0.11;
    vec2 s = sole(vec2(dot(d, across), dot(d, along)), px) * (0.7 + 0.3 * r.y);
    press = max(press, s.x);
    lip = max(lip, s.y);
  }
  ${wheels ? /* glsl */ `
  float z = p.y;
  float x = abs(p.x - (${wheels.line})) - ${(wheels.gauge / 2).toFixed(3)};
  float e = abs(x) / ${(wheels.width / 2).toFixed(3)};
  float soft = 0.15 + px * ${(1 / wheels.width).toFixed(1)};
  float cleat = 0.5 + 0.5 * sin((p.y + abs(x)) * 60.0) * seen(9.5, px);
  float worn = smoothstep(0.25, 0.5, vnoise(vec3(p.y * 0.5, 8.0, 8.0)));
  press = max(press, (1.0 - smoothstep(1.0 - soft, 1.0 + soft, e)) * (0.6 + 0.4 * cleat) * worn);
  lip = max(lip, smoothstep(0.95, 1.2, e) * (1.0 - smoothstep(1.2, 1.7, e)) * worn);` : ""}
  float near = seen(1.8, px);
  return vec2(${depth} * (0.4 * lip * (1.0 - press) - press), press) * near;
}
float traffic(vec2 p) {
  float t = 0.0;
  for (int i = 0; i < ${walkers}; i++) { float d = (p.x - line(p.y, float(i))) / 0.55; t = max(t, exp(-d * d)); }
  return t;
}
`;

function grow(kind: keyof typeof BODIES, on?: keyof typeof TRAILS) {
  const trail: Trail | undefined = on && TRAILS[on];
  const space = FIXED.has(kind) ? "(modelMatrix * vec4(transformed, 1.0)).xyz" : "transformed * length(modelMatrix[0].xyz)";
  return {
    customProgramCacheKey: () => `relic-${kind}-${on ?? ""}`,
    onBeforeCompile: (s: WebGLProgramParametersWithUniforms) => {
      Object.assign(s.uniforms, noiseUniforms());
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vGrow;")
        .replace("#include <project_vertex>", `#include <project_vertex>\nvGrow = ${space};`);
      s.fragmentShader = s.fragmentShader
        .replace(
          "#include <common>",
          /* glsl */ `#include <common>
          varying vec3 vGrow;
          ${NOISE_GLSL}
          ${trail ? trackGLSL(trail) : ""}
          void grow(vec3 p, float px, out vec3 tint, out float rough, out float metal, out float height, out float glow) {
            metal = 1.0;
            glow = 1.0;
            ${BODIES[kind]}
          }`,
        )
        .replace(
          "#include <color_fragment>",
          /* glsl */ `#include <color_fragment>
          vec3 gTint; float gRough, gMetal, gHeight, gGlow;
          grow(vGrow, length(fwidth(vGrow)), gTint, gRough, gMetal, gHeight, gGlow);
          vec2 gTrack = vec2(0.0);
          ${trail ? /* glsl */ `
          vec2 gP = vGrow.xz;
          float gPx = length(fwidth(gP));
          vec2 gT = track(gP, gPx);
          // Sampled a pixel over each way rather than differenced across the 2x2 quad, so the edges stay crisp.
          gTrack = vec2(track(gP + dFdx(gP), gPx).x, track(gP + dFdy(gP), gPx).x) - gT.x;
          float gWear = traffic(gP) * ${trail.wear.toFixed(2)};
          gTint *= (1.0 - ${trail.stain.toFixed(2)} * gT.y) * (1.0 - 0.6 * gWear);
          gRough = mix(gRough, ${trail.damp.toFixed(2)}, gT.y) * (1.0 - gWear);` : ""}
          diffuseColor.rgb *= gTint;`,
        )
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = roughness * gRough;")
        .replace("#include <metalnessmap_fragment>", "float metalnessFactor = metalness * gMetal;")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance *= gGlow;")
        // Same surface-gradient bump three uses for bumpMap, fed by the noise height.
        .replace(
          "#include <normal_fragment_maps>",
          /* glsl */ `
          vec3 gX = dFdx(-vViewPosition), gY = dFdy(-vViewPosition);
          vec3 gA = cross(gY, normal), gB = cross(normal, gX);
          float gDet = dot(gX, gA) * faceDirection;
          normal = normalize(abs(gDet) * normal - sign(gDet) * ((dFdx(gHeight) + gTrack.x) * gA + (dFdy(gHeight) + gTrack.y) * gB));`,
        );
    },
  };
}

export type Grown = ReturnType<typeof grow>;

/** The same surface, also showing a mirrored render of the room wherever it is smooth enough to. */
export function mirrored(surface: Grown, { texture, matrix, shine }: { texture: Texture; matrix: Matrix4; shine: number }): Grown {
  return {
    customProgramCacheKey: () => `${surface.customProgramCacheKey()}-mirror`,
    onBeforeCompile: (s) => {
      surface.onBeforeCompile(s);
      Object.assign(s.uniforms, { mirrorMap: { value: texture }, mirrorMatrix: { value: matrix }, mirrorShine: { value: shine } });
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nuniform mat4 mirrorMatrix;\nvarying vec4 vMirror;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvMirror = mirrorMatrix * vec4(transformed, 1.0);");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform sampler2D mirrorMap;\nuniform float mirrorShine;\nvarying vec4 vMirror;")
        .replace(
          "#include <opaque_fragment>",
          /* glsl */ `
          float mGloss = 1.0 - smoothstep(0.08, 0.75, roughnessFactor);
          float mFresnel = 0.12 + 0.88 * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 4.0);
          // The bumps that shade the floor also bend what it reflects.
          vec2 mUv = vMirror.xy / vMirror.w + (normal - normalize(vNormal)).xy * 0.12;
          vec3 mRoom = textureLod(mirrorMap, mUv, roughnessFactor * 6.0).rgb;
          outgoingLight = mix(outgoingLight, mRoom, saturate(mGloss * mFresnel * mirrorShine));
          #include <opaque_fragment>`,
        );
    },
  };
}

/**
 * Subsurface scattering: light that enters the material and leaves somewhere else. It softens the shadow line,
 * tinted by `scatter` (red for flesh, honey for wax), and glows through where the lamp stands behind.
 * Wraps a grown surface, or stands alone on a plain material.
 */
export function translucent(scatter: [number, number, number], surface?: Grown): Grown {
  const tint = `vec3(${scatter.map((v) => v.toFixed(2)).join(", ")})`;
  return {
    customProgramCacheKey: () => `${surface?.customProgramCacheKey() ?? "relic-plain"}-sss-${tint}`,
    onBeforeCompile: (s) => {
      surface?.onBeforeCompile(s);
      s.fragmentShader = s.fragmentShader.replace(
        "#include <lights_physical_pars_fragment>",
        /* glsl */ `#include <lights_physical_pars_fragment>
        void RE_Direct_Scatter(const in IncidentLight light, const in vec3 position, const in vec3 n, const in vec3 v, const in vec3 ccNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
          RE_Direct_Physical(light, position, n, v, ccNormal, material, reflectedLight);
          float nl = dot(n, light.direction);
          float wrap = saturate((nl + 0.6) / 1.6);
          float bleed = max(wrap * wrap - saturate(nl), 0.0);
          float through = pow(saturate(dot(v, -normalize(light.direction + n * 0.4))), 3.0) * 0.7;
          reflectedLight.directDiffuse += light.color * BRDF_Lambert(material.diffuseContribution) * ${tint} * (bleed + through);
        }
        #undef RE_Direct
        #define RE_Direct RE_Direct_Scatter`,
      );
    },
  };
}

/** Spread onto a standard material: <meshStandardMaterial {...CONCRETE} color="#8a8781" />. */
export const CONCRETE = grow("concrete");
export const SCREED = grow("screed");
export const MARBLE = translucent([0.75, 0.62, 0.45], grow("marble"));
export const WAX = translucent([1.5, 0.95, 0.45]);
export const SKIN = translucent([1.7, 0.42, 0.25]);
export const PLASTER = grow("plaster");
export const PATINA = grow("patina");
export const POLISH = grow("polish");
export const RUBBER = grow("rubber");
export const ASHLAR = grow("ashlar");
export const HAMMERED = grow("hammered");
export const LEATHER = grow("leather");
export const CLOTH = grow("cloth");
export const WOOD = grow("wood");
export const FROST = translucent([0.5, 0.9, 1.2], grow("frost"));
export const MENDED = translucent([0.9, 0.7, 0.55], grow("mended"));
export const EMBER = grow("ember");
export const AMBER = translucent([1.7, 0.8, 0.2], grow("amber"));
// Floors people have walked on. Flat, world-aligned ground only.
export const YARD_FLOOR = grow("screed", "yard");
export const HALL_FLOOR = grow("terrazzo", "hall");
export const GALLERY_FLOOR = grow("terrazzo", "gallery");
export const VAULT_FLOOR = grow("screed", "vault");
