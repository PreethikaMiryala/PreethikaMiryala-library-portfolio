import * as THREE from 'three';

/** A seeded random generator, so every book's textures look the same on each visit. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d')! };
}

function toTexture(canvas: HTMLCanvasElement, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const cache = new Map<string, THREE.CanvasTexture>();

/** Front board of a hardcover: cloth grain with the title pressed in gold. */
export function coverArtTexture(key: string, base: string, title: string, subtitle: string) {
  const hit = cache.get(`cover-${key}`);
  if (hit) return hit;
  const W = 640;
  const H = 880;
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  const r = rng(key.length * 977 + base.charCodeAt(1));
  // Cloth weave: fine crossed threads
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = `rgba(${r() > 0.5 ? '0,0,0' : '255,250,235'},${0.02 + r() * 0.035})`;
    if (r() > 0.5) ctx.fillRect(r() * W, r() * H, 1 + r() * 10, 1);
    else ctx.fillRect(r() * W, r() * H, 1, 1 + r() * 10);
  }
  // Soft light falling across the board, and darker corners
  const sheen = ctx.createLinearGradient(0, 0, W, H);
  sheen.addColorStop(0, 'rgba(255,255,240,0.12)');
  sheen.addColorStop(0.5, 'rgba(255,255,240,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.12)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);
  // Gilt frame
  ctx.strokeStyle = '#c9a25e';
  ctx.lineWidth = 6;
  ctx.strokeRect(46, 46, W - 92, H - 92);
  ctx.lineWidth = 2;
  ctx.strokeRect(60, 60, W - 120, H - 120);
  // Pressed title: dark shadow below, gold face above, so it reads as embossed
  const font = 'Cormorant Garamond, Georgia, serif';
  const lines = wrap(ctx, title.toUpperCase(), `600 96px ${font}`, W - 200);
  const startY = H * 0.42 - ((lines.length - 1) * 110) / 2;
  lines.forEach((line, i) => {
    const y = startY + i * 110;
    ctx.font = `600 96px ${font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillText(line, W / 2 + 2, y + 4);
    const g = ctx.createLinearGradient(0, y - 40, 0, y + 40);
    g.addColorStop(0, '#f6dc9a');
    g.addColorStop(0.5, '#d8ae61');
    g.addColorStop(1, '#a9803e');
    ctx.fillStyle = g;
    ctx.fillText(line, W / 2, y);
  });
  if (subtitle) {
    ctx.font = `italic 40px ${font}`;
    ctx.fillStyle = 'rgba(246,220,154,0.85)';
    ctx.fillText(subtitle, W / 2, H * 0.42 + lines.length * 60 + 40);
  }
  // Small gilt ornament above the title
  ctx.fillStyle = '#d8ae61';
  ctx.fillRect(W / 2 - 60, H * 0.22, 120, 3);
  const tex = toTexture(canvas);
  cache.set(`cover-${key}`, tex);
  return tex;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, font: string, maxW: number) {
  ctx.font = font;
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Warm ivory paper with fibres, a faint mottling, and a slight shadow at the spine. */
export function paperTexture() {
  const hit = cache.get('paper');
  if (hit) return hit;
  const W = 512;
  const H = 712;
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.fillStyle = '#f2e9d6';
  ctx.fillRect(0, 0, W, H);
  const r = rng(4242);
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = `rgba(${r() > 0.5 ? '120,90,50' : '255,255,250'},${0.025 + r() * 0.035})`;
    const len = 4 + r() * 16;
    ctx.save();
    ctx.translate(r() * W, r() * H);
    ctx.rotate(r() * Math.PI);
    ctx.fillRect(0, 0, len, 0.8);
    ctx.restore();
  }
  for (let i = 0; i < 90; i++) {
    const g = ctx.createRadialGradient(r() * W, r() * H, 0, r() * W, r() * H, 30 + r() * 70);
    g.addColorStop(0, 'rgba(160,120,70,0.05)');
    g.addColorStop(1, 'rgba(160,120,70,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  // Gutter shadow: the spine end of each sheet is darker, as it curls into the binding
  const gutter = ctx.createLinearGradient(0, 0, W * 0.12, 0);
  gutter.addColorStop(0, 'rgba(70,45,20,0.28)');
  gutter.addColorStop(1, 'rgba(70,45,20,0)');
  ctx.fillStyle = gutter;
  ctx.fillRect(0, 0, W * 0.12, H);
  const tex = toTexture(canvas);
  cache.set('paper', tex);
  return tex;
}

/** Endpaper inside the boards: a plain tint with a faint pattern. */
export function endpaperTexture(base: string) {
  const key = `end-${base}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  const r = rng(77);
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`;
    ctx.fillRect(r() * 256, r() * 256, 2, 2);
  }
  const tex = toTexture(canvas);
  cache.set(key, tex);
  return tex;
}
