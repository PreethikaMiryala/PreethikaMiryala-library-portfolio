import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Volumetric light: an open cone under the lamp, shaded so it reads as light
 * scattering through dusty air. Brightest near the bulb, fading with distance,
 * soft at the silhouette (view-angle falloff) and stirred by drifting 3D noise.
 * Additive and depth-tested, so the shelf and desk cut it off naturally.
 */
const vertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying float vH;
  uniform float uHeight;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vH = (uHeight * 0.5 - position.y) / uHeight; // 0 at the bulb, 1 at the far end
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const fragment = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying float vH;
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;

  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }

  void main() {
    vec3 V = normalize(cameraPosition - vWorld);
    float facing = abs(dot(normalize(vNormalW), V));
    float edge = pow(facing, 1.6);                    // soft silhouette
    float fall = pow(1.0 - clamp(vH, 0.0, 1.0), 1.8); // decays away from the bulb
    float dust = 0.65 + 0.35 * noise(vWorld * 2.2 + vec3(0.0, -uTime * 0.12, uTime * 0.05));
    float a = edge * fall * dust * uIntensity;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

export function VolumetricCone({ lit, height = 3.1, top = 0.22, bottom = 2.4 }: { lit: () => number; height?: number; top?: number; bottom?: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null!);
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#ffcf95') },
      uIntensity: { value: 0.16 },
      uTime: { value: 0 },
      uHeight: { value: height },
    }),
    [height],
  );
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uIntensity.value = 0.16 * lit();
  });
  return (
    <mesh position={[0, -height / 2 - 0.25, 0]} renderOrder={10} raycast={() => null}>
      <cylinderGeometry args={[top, bottom, height, 64, 1, true]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
