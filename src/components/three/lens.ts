import { wrapEffect } from "@react-three/postprocessing";
import { Effect, EffectAttribute } from "postprocessing";
import { Matrix4, Uniform, Vector3, type Camera, type WebGLRenderer, type WebGLRenderTarget } from "three";

/**
 * Motion blur from the camera's own movement: each pixel is traced back to where it stood last frame and smeared
 * along that path. Standing still costs nothing visible, and the exposure is timed, so slow frames do not smear more.
 */
class MotionBlurEffect extends Effect {
  private camera?: Camera;
  private before = new Matrix4();
  private now = new Matrix4();
  private fresh = true;

  constructor() {
    super(
      "MotionBlur",
      /* glsl */ `
      uniform mat4 reproject;
      uniform float shutter;
      void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
        vec4 was = reproject * vec4(vec3(uv, depth) * 2.0 - 1.0, 1.0);
        vec2 path = (uv - (was.xy / was.w * 0.5 + 0.5)) * shutter;
        float reach = length(path);
        if (was.w <= 0.0 || reach < 0.0008) { outputColor = inputColor; return; }
        path *= min(1.0, 0.045 / reach);
        float jitter = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.0058)))) - 0.5;
        vec3 sum = vec3(0.0);
        for (int i = 0; i < 9; i++) sum += texture2D(inputBuffer, uv + path * ((float(i) + jitter) / 8.0 - 0.5)).rgb;
        outputColor = vec4(sum / 9.0, inputColor.a);
      }`,
      {
        attributes: EffectAttribute.DEPTH | EffectAttribute.CONVOLUTION,
        uniforms: new Map<string, Uniform>([["reproject", new Uniform(new Matrix4())], ["shutter", new Uniform(0)]]),
      },
    );
  }

  override set mainCamera(camera: Camera) {
    this.camera = camera;
  }

  override update(_: WebGLRenderer, __: WebGLRenderTarget, dt = 1 / 60) {
    if (!this.camera) return;
    this.now.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    if (this.fresh) this.before.copy(this.now);
    this.fresh = false;
    (this.uniforms.get("reproject")!.value as Matrix4).copy(this.now).invert().premultiply(this.before);
    // Half of a 1/30 s frame, whatever the real frame time was.
    this.uniforms.get("shutter")!.value = Math.min(1, 1 / 60 / Math.max(dt, 1e-3));
    this.before.copy(this.now);
  }
}

export const MotionBlur = wrapEffect(MotionBlurEffect);

type Look = {
  /** Added where the picture is dark. */
  shadows: [number, number, number];
  /** Multiplied in where it is bright. */
  highlights: [number, number, number];
  /** 0 leaves the curve alone, 1 is a full S; black stays black and nothing dark is crushed to it. */
  contrast: number;
  saturation: number;
  /** Gamma on the finished curve; below 1 opens the shadows. */
  gamma: number;
};

/** One look per place, so you know where you are by colour alone. */
export const LOOKS = {
  // Cold dusk outside, warm light from within.
  arrival: { shadows: [0, 0.006, 0.028], highlights: [1.1, 1.01, 0.88], contrast: 0.3, saturation: 1.05, gamma: 0.8 },
  // Clean print stock: neutral, open shadows, so the artworks keep their own colour.
  gallery: { shadows: [0.012, 0.01, 0.004], highlights: [1.02, 1.0, 0.975], contrast: 0.15, saturation: 1.06, gamma: 1 },
  // Sodium lamps against green-black.
  vault: { shadows: [0, 0.01, 0.012], highlights: [1.12, 1.01, 0.84], contrast: 0.3, saturation: 1.0, gamma: 0.72 },
} satisfies Record<string, Look>;

class GradeEffect extends Effect {
  constructor({ look }: { look: Look }) {
    super(
      "Grade",
      /* glsl */ `
      uniform vec3 shadows;
      uniform vec3 highlights;
      uniform float contrast;
      uniform float saturation;
      uniform float gamma;
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        // Graded as the eye sees it, not in linear light, so shadows and highlights split where they look like they do.
        vec3 c = pow(max(inputColor.rgb, 0.0), vec3(1.0 / 2.2));
        c = clamp(c, 0.0, 1.0);
        c = mix(c, c * c * (3.0 - 2.0 * c), contrast);
        c = pow(c, vec3(gamma));
        float l = dot(clamp(c, 0.0, 1.0), vec3(0.2126, 0.7152, 0.0722));
        c = mix(vec3(l), c, saturation);
        c += shadows * (1.0 - l) * (1.0 - l);
        c *= mix(vec3(1.0), highlights, smoothstep(0.15, 0.85, l));
        // A breath of grain, which also breaks up banding in the dark.
        c += (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.0058)))) - 0.5) * 0.014;
        outputColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(2.2)), inputColor.a);
      }`,
      {
        uniforms: new Map<string, Uniform>([
          ["shadows", new Uniform(new Vector3(...look.shadows))],
          ["highlights", new Uniform(new Vector3(...look.highlights))],
          ["contrast", new Uniform(look.contrast)],
          ["saturation", new Uniform(look.saturation)],
          ["gamma", new Uniform(look.gamma)],
        ]),
      },
    );
  }
}

export const Grade = wrapEffect(GradeEffect);
