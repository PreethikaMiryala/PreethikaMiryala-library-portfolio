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
    ctx.fillStyle = '#4a2f1f';
    ctx.fillRect(0, 0, 512, 512);
    const r = rng(7);
    for (let i = 0; i < 180; i++) {
      const y = r() * 512;
      const amp = 2 + r() * 6;
      const freq = 0.005 + r() * 0.01;
      const phase = r() * 6.28;
      const shade = r() > 0.5 ? 'rgba(20,11,6,0.35)' : 'rgba(130,86,55,0.22)';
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
    ctx.fillStyle = '#2a2320';
    ctx.fillRect(0, 0, 512, 512);
    const r = rng(21);
    for (let i = 0; i < 90; i++) {
      ctx.strokeStyle = `rgba(${r() > 0.5 ? '0,0,0' : '120,95,70'},${0.08 + r() * 0.1})`;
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
    ctx.fillStyle = '#8c6c54';
    ctx.fillRect(0, 0, 512, 512);
    const r = rng(33);
    for (let i = 0; i < 2600; i++) {
      const v = 110 + Math.floor(r() * 50);
      ctx.fillStyle = `rgba(${v + 20},${v},${v - 12},0.08)`;
      ctx.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3);
    }
  });
}

/** Dark floorboards. */
export function floorTexture() {
  return canvasTexture('floor', 512, 512, (ctx) => {
    ctx.fillStyle = '#2b1b12';
    ctx.fillRect(0, 0, 512, 512);
    const planks = 8;
    const h = 512 / planks;
    const r = rng(9);
    for (let p = 0; p < planks; p++) {
      ctx.fillStyle = `hsl(${22 + r() * 6}, ${35 + r() * 10}%, ${10 + r() * 6}%)`;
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

/**
 * Daylight through the window: a hazy, sunlit garden seen out of focus.
 * Soft foliage masses in sage and olive, with a warm glow at the upper right.
 */
export function daySkyTexture() {
  return canvasTexture('day-garden', 512, 900, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 900);
    g.addColorStop(0, '#fbf3df');
    g.addColorStop(0.45, '#f1e7c9');
    g.addColorStop(1, '#c9c29a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 900);
    const r = rng(733);
    ctx.filter = 'blur(14px)';
    const greens = ['#a8b27c', '#8f9d63', '#c3c792', '#7d8a55', '#b9b884'];
    for (let i = 0; i < 70; i++) {
      const y = 260 + r() * 640;
      ctx.globalAlpha = 0.22 + r() * 0.35 * (y / 900);
      ctx.fillStyle = greens[Math.floor(r() * greens.length)];
      ctx.beginPath();
      ctx.arc(r() * 512, y, 30 + r() * 70, 0, Math.PI * 2);
      ctx.fill();
    }
    // Tree trunks, far away and soft
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#5b5536';
    for (let i = 0; i < 4; i++) ctx.fillRect(40 + r() * 430, 420 + r() * 120, 8 + r() * 10, 600);
    // Sun glow
    ctx.filter = 'blur(30px)';
    ctx.globalAlpha = 0.85;
    const s = ctx.createRadialGradient(380, 170, 10, 380, 170, 260);
    s.addColorStop(0, '#fffaf0');
    s.addColorStop(1, 'rgba(255,248,230,0)');
    ctx.fillStyle = s;
    ctx.fillRect(0, 0, 512, 600);
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
  });
}

/**
 * Ribbed glass for the pendant: fine vertical flutes around the dome (lathe u),
 * brighter toward the open rim, where the bulb sits.
 */
export function ribbedGlassTexture() {
  return canvasTexture('ribbed-glass', 512, 128, (ctx) => {
    const v = ctx.createLinearGradient(0, 0, 0, 128);
    v.addColorStop(0, '#ffffff');
    v.addColorStop(1, '#b9a68a');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, 512, 128);
    const ribs = 56;
    for (let i = 0; i < ribs; i++) {
      const x = (i / ribs) * 512;
      const w = 512 / ribs;
      const g = ctx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, 'rgba(60,40,20,0.28)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.18)');
      g.addColorStop(1, 'rgba(60,40,20,0.28)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, w, 128);
    }
  });
}

/** A small landscape painting for the picture frame: trees by a path at golden hour. */
export function landscapeTexture() {
  return canvasTexture('landscape', 256, 320, (ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 200);
    sky.addColorStop(0, '#e9d7b0');
    sky.addColorStop(1, '#f3e2bd');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 256, 320);
    const ground = ctx.createLinearGradient(0, 190, 0, 320);
    ground.addColorStop(0, '#9a8a55');
    ground.addColorStop(1, '#6d5a35');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 190, 256, 130);
    // Path
    ctx.fillStyle = '#d8c39a';
    ctx.beginPath();
    ctx.moveTo(110, 200);
    ctx.lineTo(140, 200);
    ctx.lineTo(210, 320);
    ctx.lineTo(60, 320);
    ctx.fill();
    // Trees
    const r = rng(41);
    ctx.filter = 'blur(1.5px)';
    for (let i = 0; i < 26; i++) {
      const x = r() * 256;
      const y = 120 + r() * 90;
      ctx.fillStyle = ['#7c3f22', '#a8562a', '#5f6b3a', '#8a7a3a', '#b36b33'][Math.floor(r() * 5)];
      ctx.beginPath();
      ctx.arc(x, y, 18 + r() * 24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.filter = 'none';
    ctx.fillStyle = '#3b2a1c';
    for (let i = 0; i < 7; i++) ctx.fillRect(r() * 256, 190, 3, 40 + r() * 30);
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
    const maxLen = height * 0.6;
    let size = Math.round(width * 0.5);
    ctx.font = `600 ${size}px ${font}`;
    // Long titles (e.g. repository names) get a smaller type before any squeezing.
    const natural = ctx.measureText(title).width;
    if (natural > maxLen) {
      size = Math.max(Math.round(size * 0.7), Math.floor((size * maxLen) / natural));
      ctx.font = `600 ${size}px ${font}`;
    }
    ctx.fillText(title, 0, 0, maxLen);
    const titleLen = Math.min(ctx.measureText(title).width, maxLen);
    if (sub) {
      ctx.fillStyle = soft;
      ctx.font = `400 ${Math.round(width * 0.2)}px ${font}`;
      ctx.fillText(sub, titleLen + size * 0.8, size * 0.1, height * 0.3);
    }
    ctx.restore();

    // Unlabelled books are dressed as old leather bindings: raised bands and a title label.
    if (!title && !num) {
      ctx.fillStyle = gold;
      const r2 = rng(hash(key) ^ 0x51);
      for (const y0 of [0.07, 0.11, 0.86, 0.9]) ctx.fillRect(width * 0.08, height * y0, width * 0.84, Math.max(1, height * 0.006));
      if (r2() > 0.35) {
        const ly = 0.15 + r2() * 0.08;
        ctx.fillStyle = r2() > 0.5 ? 'rgba(20,12,8,0.35)' : 'rgba(110,30,24,0.4)';
        ctx.fillRect(width * 0.16, height * ly, width * 0.68, height * 0.08);
        ctx.fillStyle = gold;
        ctx.globalAlpha = 0.75;
        for (let i = 0; i < 2; i++) ctx.fillRect(width * 0.26, height * (ly + 0.022 + i * 0.026), width * (0.26 + r2() * 0.2), Math.max(1, height * 0.004));
        ctx.globalAlpha = 1;
      }
    }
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

/** An antique globe: parchment seas, umber land masses, faint graticule. */
export function globeTexture() {
  return canvasTexture('globe', 512, 256, (ctx) => {
    ctx.fillStyle = '#d6bd86';
    ctx.fillRect(0, 0, 512, 256);
    const r = rng(907);
    ctx.fillStyle = '#8b6a3c';
    for (let c = 0; c < 7; c++) {
      const cx = r() * 512;
      const cy = 50 + r() * 156;
      for (let i = 0; i < 14; i++) {
        ctx.beginPath();
        ctx.arc(cx + (r() - 0.5) * 70, cy + (r() - 0.5) * 50, 8 + r() * 18, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(70,45,20,0.35)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    for (let y = 32; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
  });
}

/** Vertical falloff for the LED wash on the back of each compartment: bright under the strip, fading down. */
export function washTexture() {
  return canvasTexture('led-wash', 8, 256, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.18, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.14)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 8, 256);
  });
}
