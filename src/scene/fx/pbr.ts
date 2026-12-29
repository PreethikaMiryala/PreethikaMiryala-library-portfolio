import * as THREE from 'three';

/**
 * PBR maps derived from the procedural colour textures: the luminance of each
 * canvas is treated as a height field, turned into a tangent-space normal map
 * (Sobel) and a roughness map. Nothing is downloaded; results are cached.
 */
const cache = new Map<string, { normalMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture }>();

function lumaOf(img: CanvasImageSource & { width: number; height: number }) {
  const w = img.width;
  const h = img.height;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, w, h).data;
  const L = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
  return { L, w, h };
}

function toTexture(w: number, h: number, fill: (data: Uint8ClampedArray) => void, like: THREE.Texture) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  fill(img.data);
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace; // data, not colour
  t.wrapS = like.wrapS;
  t.wrapT = like.wrapT;
  t.repeat.copy(like.repeat);
  t.anisotropy = 8;
  return t;
}

/**
 * @param tex       a CanvasTexture whose image is the colour canvas
 * @param strength  bump height of the normal map
 * @param rough     [base, variation]: dark grooves read rougher than polished tops
 */
export function pbrMaps(key: string, tex: THREE.Texture, strength = 2, rough: [number, number] = [0.6, 0.25]) {
  const hit = cache.get(key);
  if (hit) return hit;
  const { L, w, h } = lumaOf(tex.image as HTMLCanvasElement);
  const at = (x: number, y: number) => L[((y + h) % h) * w + ((x + w) % w)];

  const normalMap = toTexture(w, h, (d) => {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1);
        const dy = at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1);
        let nx = -dx * strength;
        let ny = dy * strength;
        let nz = 1;
        const len = Math.hypot(nx, ny, nz);
        nx /= len;
        ny /= len;
        nz /= len;
        const i = (y * w + x) * 4;
        d[i] = (nx * 0.5 + 0.5) * 255;
        d[i + 1] = (ny * 0.5 + 0.5) * 255;
        d[i + 2] = (nz * 0.5 + 0.5) * 255;
        d[i + 3] = 255;
      }
    }
  }, tex);

  // Normalise luminance so the variation range holds for dark and light textures alike.
  let lo = 1;
  let hi = 0;
  for (const v of L) {
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  const span = Math.max(1e-3, hi - lo);
  const roughnessMap = toTexture(w, h, (d) => {
    for (let i = 0; i < w * h; i++) {
      const n = (L[i] - lo) / span;
      const r = THREE.MathUtils.clamp(rough[0] + (0.5 - n) * rough[1] * 2, 0.04, 1);
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = r * 255; // three reads roughness from G
      d[i * 4 + 3] = 255;
    }
  }, tex);

  const out = { normalMap, roughnessMap };
  cache.set(key, out);
  return out;
}

/**
 * A soft room environment for image-based lighting, so metals and varnish have
 * something to reflect. Built once from three's procedural RoomEnvironment.
 */
export async function roomEnvironment(renderer: THREE.WebGLRenderer) {
  const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return env;
}
