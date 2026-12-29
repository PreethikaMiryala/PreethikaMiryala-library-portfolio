import * as THREE from 'three';
import { BlendFunction, Effect, EffectAttribute } from 'postprocessing';

/**
 * Camera motion blur. Each pixel's world position is rebuilt from the depth
 * buffer, projected with last frame's camera, and the colour is smeared along
 * the difference. Depth-aware, so near objects streak more than the far wall.
 * Strength is normalised to a 1/60 s shutter, so it looks the same at any fps.
 */
const motionFrag = /* glsl */ `
  uniform mat4 uInvProj;
  uniform mat4 uCamWorld;
  uniform mat4 uPrevViewProj;
  uniform float uStrength;

  void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
    vec4 ndc = vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
    vec4 view = uInvProj * ndc;
    view /= view.w;
    vec4 world = uCamWorld * view;
    vec4 prev = uPrevViewProj * world;
    vec2 prevUv = prev.xy / prev.w * 0.5 + 0.5;
    vec2 vel = (uv - prevUv) * uStrength;
    float len = length(vel);
    if (len < 0.0004) { outputColor = inputColor; return; }
    vel *= min(1.0, 0.035 / len); // cap the streak
    vec4 acc = vec4(0.0);
    for (int i = 0; i < SAMPLES; i++) {
      float t = float(i) / float(SAMPLES - 1) - 0.5;
      acc += texture2D(inputBuffer, uv - vel * t);
    }
    outputColor = acc / float(SAMPLES);
  }
`;

export class MotionBlurEffect extends Effect {
  private camera: THREE.Camera;
  private prev = new THREE.Matrix4();
  private hasPrev = false;
  /** Fraction of a 1/60 s frame the shutter stays open. */
  shutter: number;

  constructor(camera: THREE.Camera, { samples = 10, shutter = 0.6 } = {}) {
    super('MotionBlurEffect', motionFrag, {
      attributes: EffectAttribute.DEPTH | EffectAttribute.CONVOLUTION,
      blendFunction: BlendFunction.NORMAL,
      defines: new Map([['SAMPLES', String(samples)]]),
      uniforms: new Map<string, THREE.Uniform>([
        ['uInvProj', new THREE.Uniform(new THREE.Matrix4())],
        ['uCamWorld', new THREE.Uniform(new THREE.Matrix4())],
        ['uPrevViewProj', new THREE.Uniform(new THREE.Matrix4())],
        ['uStrength', new THREE.Uniform(0)],
      ]),
    });
    this.camera = camera;
    this.shutter = shutter;
  }

  update(_renderer: THREE.WebGLRenderer, _input: THREE.WebGLRenderTarget, deltaTime = 1 / 60) {
    const cam = this.camera;
    cam.updateMatrixWorld();
    const u = this.uniforms;
    (u.get('uInvProj')!.value as THREE.Matrix4).copy(cam.projectionMatrixInverse);
    (u.get('uCamWorld')!.value as THREE.Matrix4).copy(cam.matrixWorld);
    (u.get('uPrevViewProj')!.value as THREE.Matrix4).copy(this.hasPrev ? this.prev : new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    u.get('uStrength')!.value = (this.shutter * (1 / 60)) / Math.max(deltaTime, 1 / 240);
    this.prev.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    this.hasPrev = true;
  }
}

/**
 * Colour grading after tone mapping: lift / gamma / gain per channel, then a
 * split tone that pushes shadows cool and highlights warm, and a saturation trim.
 */
const gradeFrag = /* glsl */ `
  uniform vec3 uLift;
  uniform vec3 uGamma;
  uniform vec3 uGain;
  uniform vec3 uShadowTint;
  uniform vec3 uHighlightTint;
  uniform float uSplit;
  uniform float uSaturation;

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec3 c = clamp(inputColor.rgb, 0.0, 1.0);
    c = uGain * (c + uLift * (1.0 - c));
    c = pow(max(c, vec3(0.0)), 1.0 / uGamma);
    // Split tone as a hue shift that keeps luminance: blacks stay black, no haze.
    const vec3 W = vec3(0.2126, 0.7152, 0.0722);
    float l = dot(c, W);
    vec3 tint = mix(uShadowTint, uHighlightTint, smoothstep(0.02, 0.5, l));
    c *= 1.0 + (tint / max(dot(tint, W), 1e-3) - 1.0) * uSplit;
    l = dot(c, W);
    c = mix(vec3(l), c, uSaturation);
    outputColor = vec4(c, inputColor.a);
  }
`;

export interface GradeOptions {
  lift?: [number, number, number];
  gamma?: [number, number, number];
  gain?: [number, number, number];
  shadowTint?: string;
  highlightTint?: string;
  split?: number;
  saturation?: number;
}

export class ColorGradeEffect extends Effect {
  constructor(o: GradeOptions = {}) {
    super('ColorGradeEffect', gradeFrag, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([
        ['uLift', new THREE.Uniform(new THREE.Vector3(...(o.lift ?? [0.0, 0.0, 0.0015])))],
        ['uGamma', new THREE.Uniform(new THREE.Vector3(...(o.gamma ?? [1.0, 0.99, 0.97])))],
        ['uGain', new THREE.Uniform(new THREE.Vector3(...(o.gain ?? [1.04, 1.0, 0.95])))],
        ['uShadowTint', new THREE.Uniform(new THREE.Color(o.shadowTint ?? '#1b2a44'))],
        ['uHighlightTint', new THREE.Uniform(new THREE.Color(o.highlightTint ?? '#ffb470'))],
        ['uSplit', new THREE.Uniform(o.split ?? 0.12)],
        ['uSaturation', new THREE.Uniform(o.saturation ?? 1.06)],
      ]),
    });
  }
}
