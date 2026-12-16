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
    ctx.fillStyle = '#4a3b30';
    ctx.fillRect(0, 0, 512, 512);
    const r = rng(33);
    for (let i = 0; i < 2600; i++) {
      const v = 60 + Math.floor(r() * 40);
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
export function spineTexture(key: string, color: string, accent: string, title: string, width: number, height: number) {
  return canvasTexture(`spine-${key}`, width, height, (ctx) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);
    // Fine cloth grain
    const r = rng(hash(key));
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(${r() > 0.5 ? '0,0,0' : '255,235,200'},${0.03 + r() * 0.05})`;
      ctx.fillRect(r() * width, r() * height, 1, 1 + r() * 3);
    }
    // Gilt bands near both ends
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = Math.max(2, width * 0.08);
    const bandY = [height * 0.06, height * 0.94];
    for (const y of bandY) {
      ctx.beginPath();
      ctx.moveTo(width * 0.08, y);
      ctx.lineTo(width * 0.92, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (title) {
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = accent;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const size = Math.floor(width * 0.42);
      ctx.font = `600 ${size}px Cormorant Garamond, Georgia, serif`;
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 2;
      ctx.fillText(title.toUpperCase(), 0, 0, height * 0.82);
      ctx.restore();
    }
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
