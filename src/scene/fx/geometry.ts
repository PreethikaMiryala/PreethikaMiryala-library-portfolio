import * as THREE from 'three';

/**
 * Procedural modelling: shapes built from profiles and rules instead of
 * primitives — lathed lamp shade and vase, bent leaf cards arranged by
 * phyllotaxis, and the canvas textures (colour, alpha, normal) a leaf needs.
 */

/** Smooth a polyline profile with a Catmull-Rom spline into lathe points. */
function profile(points: [number, number][], samples = 64) {
  const curve = new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return curve.getPoints(samples);
}

/**
 * Lamp shade: a flared cone with a rolled bottom lip and a collar at the top.
 * Open at both ends; DoubleSide materials show the inside.
 */
export function shadeGeometry() {
  const pts: THREE.Vector2[] = [];
  // collar
  pts.push(new THREE.Vector2(0.22, 0.34), new THREE.Vector2(0.27, 0.34), new THREE.Vector2(0.27, 0.3));
  // flared wall, slightly bellied
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const r = 0.27 + (0.74 - 0.27) * Math.pow(t, 1.15) + Math.sin(Math.PI * t) * 0.025;
    pts.push(new THREE.Vector2(r, 0.3 - t * 0.6));
  }
  // rolled lip
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * Math.PI;
    pts.push(new THREE.Vector2(0.74 + Math.sin(a) * 0.018, -0.3 - (1 - Math.cos(a)) * 0.012));
  }
  const g = new THREE.LatheGeometry(pts, 96);
  g.computeVertexNormals();
  return g;
}

/** Amphora-like vase, from a spline profile. */
export function vaseGeometry() {
  const pts = profile([
    [0.0, 0.0],
    [0.12, 0.0],
    [0.2, 0.12],
    [0.22, 0.28],
    [0.16, 0.44],
    [0.075, 0.56],
    [0.07, 0.66],
    [0.1, 0.74],
    [0.095, 0.76],
  ]);
  const g = new THREE.LatheGeometry(pts, 72);
  g.computeVertexNormals();
  return g;
}

/**
 * One leaf card: a plane curled along its length and cupped across its width,
 * pivoting at the stem (origin at the bottom centre).
 */
/** A glazed plant pot: a flared bowl with a rolled rim. */
export function potGeometry() {
  const pts = profile([
    [0.0, 0.0],
    [0.09, 0.0],
    [0.105, 0.015],
    [0.13, 0.12],
    [0.15, 0.2],
    [0.158, 0.225],
    [0.152, 0.24],
    [0.14, 0.235],
  ]);
  const g = new THREE.LatheGeometry(pts, 48);
  g.computeVertexNormals();
  return g;
}

/**
 * Glass pendant dome (holophane style): a bell that flares to an open rim.
 * y runs from the fitter at +0.24 down to the rim at -0.15.
 */
export function domeGeometry() {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    const a = t * Math.PI * 0.5;
    const r = 0.06 + 0.37 * Math.sin(a) + 0.01 * Math.sin(t * Math.PI);
    const y = 0.24 - 0.36 * (1 - Math.cos(a)) - 0.03 * t;
    pts.push(new THREE.Vector2(r, y));
  }
  // Short flared skirt at the rim
  pts.push(new THREE.Vector2(0.44, -0.16), new THREE.Vector2(0.445, -0.165));
  const g = new THREE.LatheGeometry(pts, 96);
  g.computeVertexNormals();
  return g;
}

export function leafGeometry(len = 0.32, wid = 0.13, curl = 0.5, cup = 0.35) {
  const g = new THREE.PlaneGeometry(wid, len, 6, 12);
  g.translate(0, len / 2, 0);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const t = y / len;
    const z = -curl * len * t * t * 0.6 + (cup * x * x) / wid;
    p.setZ(i, z);
  }
  g.computeVertexNormals();
  return g;
}

/** Leaf placements by the golden angle, so the plant fills out without repeats. */
export function phyllotaxis(count: number, seed = 3) {
  const out: { yaw: number; pitch: number; scale: number; y: number }[] = [];
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const t = i / count;
    out.push({
      yaw: i * golden,
      pitch: 0.25 + t * 0.9 + (rnd() - 0.5) * 0.15, // inner leaves upright, outer ones splay
      scale: 1.15 - t * 0.45 + rnd() * 0.12,
      y: 0.28 + (1 - t) * 0.06,
    });
  }
  return out;
}

let leafMaps: { map: THREE.CanvasTexture; alphaMap: THREE.CanvasTexture; normalMap: THREE.CanvasTexture } | null = null;

/** Colour, alpha (cut-out silhouette) and normal (raised veins) for a leaf card. */
export function leafTextures() {
  if (leafMaps) return leafMaps;
  const W = 128;
  const H = 256;
  const outline = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath();
    ctx.moveTo(W / 2, H - 4);
    ctx.bezierCurveTo(W * 0.02, H * 0.7, W * 0.08, H * 0.18, W / 2, 4);
    ctx.bezierCurveTo(W * 0.92, H * 0.18, W * 0.98, H * 0.7, W / 2, H - 4);
    ctx.closePath();
  };
  const veins = (ctx: CanvasRenderingContext2D, style: string, width: number) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(W / 2, H - 4);
    ctx.lineTo(W / 2, 10);
    for (let i = 1; i < 9; i++) {
      const y = H - 4 - i * 26;
      ctx.moveTo(W / 2, y);
      ctx.quadraticCurveTo(W * 0.32, y - 10, W * 0.14, y - 30);
      ctx.moveTo(W / 2, y);
      ctx.quadraticCurveTo(W * 0.68, y - 10, W * 0.86, y - 30);
    }
    ctx.stroke();
  };
  const make = (draw: (ctx: CanvasRenderingContext2D) => void, srgb: boolean) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    draw(c.getContext('2d')!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const map = make((ctx) => {
    const g = ctx.createLinearGradient(0, H, 0, 0);
    g.addColorStop(0, '#243b2a');
    g.addColorStop(0.6, '#35593d');
    g.addColorStop(1, '#4b7550');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    veins(ctx, 'rgba(190,220,160,0.35)', 2);
  }, true);
  const alphaMap = make((ctx) => {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    outline(ctx);
    ctx.fill();
  }, false);
  // Height field (veins raised, edges falling away) → normal map.
  const hc = document.createElement('canvas');
  hc.width = W;
  hc.height = H;
  const hx = hc.getContext('2d', { willReadFrequently: true })!;
  hx.fillStyle = '#808080';
  hx.fillRect(0, 0, W, H);
  hx.filter = 'blur(1.5px)';
  veins(hx, '#ffffff', 4);
  hx.filter = 'none';
  const hd = hx.getImageData(0, 0, W, H).data;
  const at = (x: number, y: number) => hd[(Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))) * 4] / 255;
  const normalMap = make((ctx) => {
    const img = ctx.createImageData(W, H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const nx = -(at(x + 1, y) - at(x - 1, y)) * 3;
        const ny = (at(x, y + 1) - at(x, y - 1)) * 3;
        const l = Math.hypot(nx, ny, 1);
        const i = (y * W + x) * 4;
        img.data[i] = (nx / l * 0.5 + 0.5) * 255;
        img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255;
        img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255;
        img.data[i + 3] = 255;
      }
    ctx.putImageData(img, 0, 0);
  }, false);
  leafMaps = { map, alphaMap, normalMap };
  return leafMaps;
}
