import * as THREE from 'three';

/**
 * Procedural textures drawn on canvas. Nothing is downloaded, so the library
 * appears without waiting on image requests. Results are cached by key.
 */
const cache = new Map<string, THREE.CanvasTexture>();

function canvasTexture(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, srgb = true) {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
}

/** Deterministic PRNG so the grain is the same on every visit. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Dark walnut wood with long grain lines. */
export function walnutTexture(repeatX = 1, repeatY = 1) {
  const tex = canvasTexture('walnut', 512, 512, (ctx) => {
    ctx.fillStyle = '#d9b99a';
    ctx.fillRect(0, 0, 512, 512);
    const r = rng(7);
    for (let i = 0; i < 180; i++) {
      const y = r() * 512;
      const amp = 2 + r() * 6;
      const freq = 0.005 + r() * 0.01;
      const phase = r() * 6.28;
      const shade = r() > 0.5 ? 'rgba(150,100,70,0.28)' : 'rgba(255,240,220,0.3)';
      ctx.strokeStyle = shade;
      ctx.lineWidth = 0.6 + r() * 1.8;
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 8) {
        const yy = y + Math.sin(x * freq + phase) * amp;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // Subtle grain speckle
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = `rgba(15,8,4,${0.05 + r() * 0.12})`;
      ctx.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1);
    }
  });
  const t = tex.clone();
  t.needsUpdate = true;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  return t;
}

/** Dark wall panelling (wainscot) texture. */
export function wallTexture() {
  return canvasTexture('wall', 512, 512, (ctx) => {
    ctx.fillStyle = '#bcc4a9';
    ctx.fillRect(0, 0, 512, 512);
    const r = rng(21);
    for (let i = 0; i < 90; i++) {
      ctx.strokeStyle = `rgba(${r() > 0.5 ? '90,100,75' : '245,238,225'},${0.08 + r() * 0.1})`;
      ctx.lineWidth = 1 + r() * 2;
      const y = r() * 512;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + (r() - 0.5) * 20, 340, y + (r() - 0.5) * 20, 512, y);
      ctx.stroke();
    }
  });
}

/** Warm plaster wall above the wainscot. */
export function plasterTexture() {
  return canvasTexture('plaster', 512, 512, (ctx) => {
    ctx.fillStyle = '#e4e6d6';
    ctx.fillRect(0, 0, 512, 512);
    const r = rng(33);
    for (let i = 0; i < 2600; i++) {
      const v = 200 + Math.floor(r() * 40);
      ctx.fillStyle = `rgba(${v},${v},${v - 10},0.08)`;
      ctx.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3);
    }
  });
}

/** Dark floorboards. */
export function floorTexture() {
  return canvasTexture('floor', 512, 512, (ctx) => {
    ctx.fillStyle = '#d6c4ae';
    ctx.fillRect(0, 0, 512, 512);
    const planks = 8;
    const h = 512 / planks;
    const r = rng(9);
    for (let p = 0; p < planks; p++) {
      ctx.fillStyle = `hsl(${26 + r() * 6}, ${24 + r() * 8}%, ${66 + r() * 6}%)`;
      ctx.fillRect(0, p * h, 512, h);
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, p * h);
      ctx.lineTo(512, p * h);
      ctx.stroke();
      for (let i = 0; i < 10; i++) {
        ctx.strokeStyle = `rgba(0,0,0,${0.08 + r() * 0.12})`;
        ctx.beginPath();
        const y = p * h + r() * h;
        ctx.moveTo(0, y);
        ctx.lineTo(512, y + (r() - 0.5) * 4);
        ctx.stroke();
      }
    }
  });
}

/** Night sky with stars and a soft moon glow, shown through the window. */
export function nightSkyTexture() {
  return canvasTexture('night-sky', 512, 768, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 768);
    g.addColorStop(0, '#0b1224');
    g.addColorStop(0.7, '#1a2440');
    g.addColorStop(1, '#241b1a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 768);
    const r = rng(101);
    for (let i = 0; i < 260; i++) {
      const a = 0.25 + r() * 0.75;
      ctx.fillStyle = `rgba(255,240,210,${a})`;
      ctx.beginPath();
      ctx.arc(r() * 512, r() * 600, r() * 1.6 + 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Distant rooftops
    ctx.fillStyle = '#0b0a10';
    let x = 0;
    while (x < 512) {
      const w = 30 + r() * 60;
      const hh = 60 + r() * 120;
      ctx.fillRect(x, 768 - hh, w, hh);
      x += w + r() * 6;
    }
    // Lit windows across the rooftops
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(255,205,130,${0.3 + r() * 0.5})`;
      ctx.fillRect(r() * 512, 600 + r() * 150, 3, 3);
    }
  });
}

/** Day sky used when the library is switched to daylight. */
export function daySkyTexture() {
  return canvasTexture('day-sky', 512, 768, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 768);
    g.addColorStop(0, '#9fb6c4');
    g.addColorStop(0.6, '#d9d0bd');
    g.addColorStop(1, '#b8a58a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 768);
  });
}

/**
 * Book spine: cloth/leather colour with bands, gilt rules and a vertical title.
 * `title` may be empty for decorative books.
 */
/** Pale spine colours, after the reference shelf. */
export const SPINE_PALE = ['#f3d08a', '#f2c3a0', '#ece5d2', '#f5dfa6', '#d9d2c0', '#e9b98f'];
/** Muted dark spines for variety among the pale ones. */
export const SPINE_DARK = ['#4a5060', '#3a3d48', '#334a45'];

function luminance(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/**
 * A book spine in the reference style: a number at the top above a thin rule,
 * a bold vertical title, and a smaller subtitle after it.
 */
export function spineTexture(
  key: string,
  color: string,
  _accent: string,
  title: string,
  width: number,
  height: number,
  num = '',
  sub = '',
) {
  return canvasTexture(`spine-${key}`, width, height, (ctx) => {
    const light = luminance(color) > 0.5;
    const ink = light ? '#2b2118' : '#f4ead6';
    const soft = light ? '#6e5a3e' : '#cbb99a';
    const gold = light ? '#b07a2a' : '#e3bb6e';

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);
    // Fine cloth grain
    const r = rng(hash(key));
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = `rgba(${r() > 0.5 ? '0,0,0' : '255,235,200'},${0.02 + r() * 0.04})`;
      ctx.fillRect(r() * width, r() * height, 1, 1 + r() * 3);
    }
    // Soft shading along both edges of the spine
    const edge = ctx.createLinearGradient(0, 0, width, 0);
    edge.addColorStop(0, 'rgba(0,0,0,0.12)');
    edge.addColorStop(0.1, 'rgba(0,0,0,0)');
    edge.addColorStop(0.9, 'rgba(0,0,0,0)');
    edge.addColorStop(1, 'rgba(0,0,0,0.14)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, width, height);

    const font = 'Inter, system-ui, sans-serif';
    if (num) {
      ctx.fillStyle = gold;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.font = `600 ${Math.round(width * 0.34)}px ${font}`;
      ctx.fillText(num, width / 2, height * 0.035);
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1, width * 0.025);
      ctx.beginPath();
      ctx.moveTo(width * 0.18, height * 0.095);
      ctx.lineTo(width * 0.82, height * 0.095);
      ctx.stroke();
    }

    // Vertical title, reading top to bottom, then the subtitle after it
    const start = height * 0.12;
    ctx.save();
    ctx.translate(width / 2, start);
    ctx.rotate(Math.PI / 2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    const size = Math.round(width * 0.5);
    ctx.font = `600 ${size}px ${font}`;
    const maxLen = height * 0.6;
    ctx.fillText(title, 0, 0, maxLen);
    const titleLen = Math.min(ctx.measureText(title).width, maxLen);
    if (sub) {
      ctx.fillStyle = soft;
      ctx.font = `400 ${Math.round(width * 0.2)}px ${font}`;
      ctx.fillText(sub, titleLen + size * 0.8, size * 0.1, height * 0.3);
    }
    ctx.restore();

    // Thin band near the foot of the spine
    ctx.strokeStyle = gold;
    ctx.lineWidth = Math.max(1, width * 0.03);
    ctx.beginPath();
    ctx.moveTo(width * 0.2, height * 0.94);
    ctx.lineTo(width * 0.8, height * 0.94);
    ctx.stroke();
  });
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Front cover of a feature book: leather, gilt frame and the title set horizontally. */
export function coverTexture(key: string, color: string, accent: string, title: string, subtitle: string) {
  return canvasTexture(`cover-${key}`, 384, 512, (ctx) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 384, 512);
    const r = rng(hash(key) ^ 0x9e37);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(${r() > 0.5 ? '0,0,0' : '255,235,200'},${0.02 + r() * 0.04})`;
      ctx.fillRect(r() * 384, r() * 512, 1, 1 + r() * 2);
    }
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, 332, 460);
    ctx.lineWidth = 1;
    ctx.strokeRect(34, 34, 316, 444);
    ctx.globalAlpha = 1;
    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 44px Cormorant Garamond, Georgia, serif';
    wrapCenter(ctx, title.toUpperCase(), 192, 230, 300, 50);
    ctx.font = '400 18px Inter, system-ui, sans-serif';
    ctx.globalAlpha = 0.85;
    ctx.fillText(subtitle.toUpperCase(), 192, 410, 300);
  });
}

function wrapCenter(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lineH: number) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  const start = y - ((lines.length - 1) * lineH) / 2;
  lines.forEach((l, i) => ctx.fillText(l, x, start + i * lineH, maxW));
}

/** Soft radial glow sprite for dust motes and the lamp halo. */
export function glowTexture() {
  return canvasTexture('glow', 128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });
}

/** Paper for reader pages (used as CSS background via data URL). */
let paperUrl: string | null = null;
export function paperDataUrl(): string {
  if (paperUrl) return paperUrl;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f3e9d4';
  ctx.fillRect(0, 0, 512, 512);
  const r = rng(55);
  for (let i = 0; i < 3500; i++) {
    ctx.fillStyle = `rgba(120,90,50,${0.02 + r() * 0.04})`;
    ctx.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
  }
  paperUrl = canvas.toDataURL('image/jpeg', 0.85);
  return paperUrl;
}
