import { wrapEffect } from "@react-three/postprocessing";
import { Effect, EffectAttribute } from "postprocessing";
import { Matrix4, Uniform, type Camera, type WebGLRenderer, type WebGLRenderTarget } from "three";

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
