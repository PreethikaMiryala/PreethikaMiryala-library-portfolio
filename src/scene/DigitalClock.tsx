import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useLibrary } from '../store';

/*
 * A desk alarm clock: a soft-cornered matte black case with a dark mirror front, and
 * white seven-segment digits showing the visitor's local time (24-hour, HH:MM), with
 * faint unlit segments behind them, a blinking colon and a small alarm icon.
 */

/** Case size in metres. The clock stands on its base, so its centre sits H/2 above it. */
export const CLOCK_W = 0.42;
export const CLOCK_H = 0.2;
const D = 0.09;
const R = 0.018; // case corner radius
const PANEL_W = CLOCK_W - 2 * R - 0.002;
const PANEL_H = CLOCK_H - 2 * R - 0.002;

const LED = '#eef4ff';

/* ── Seven-segment digits, drawn into the panel's emissive map ── */

const CW = 1024;
const CH = Math.round((CW * PANEL_H) / PANEL_W);

//                a  b  c  d  e  f  g
const SEGMENTS: Record<string, number[]> = {
  '0': [1, 1, 1, 1, 1, 1, 0],
  '1': [0, 1, 1, 0, 0, 0, 0],
  '2': [1, 1, 0, 1, 1, 0, 1],
  '3': [1, 1, 1, 1, 0, 0, 1],
  '4': [0, 1, 1, 0, 0, 1, 1],
  '5': [1, 0, 1, 1, 0, 1, 1],
  '6': [1, 0, 1, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 0, 0],
  '8': [1, 1, 1, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1],
};

/** One segment: a long hexagon with pointed ends. */
function segment(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, t: number, horizontal: boolean) {
  const h = t / 2;
  ctx.beginPath();
  if (horizontal) {
    ctx.moveTo(x, y);
    ctx.lineTo(x + h, y - h);
    ctx.lineTo(x + len - h, y - h);
    ctx.lineTo(x + len, y);
    ctx.lineTo(x + len - h, y + h);
    ctx.lineTo(x + h, y + h);
  } else {
    ctx.moveTo(x, y);
    ctx.lineTo(x + h, y + h);
    ctx.lineTo(x + h, y + len - h);
    ctx.lineTo(x, y + len);
    ctx.lineTo(x - h, y + len - h);
    ctx.lineTo(x - h, y + h);
  }
  ctx.closePath();
  ctx.fill();
}

function digit(ctx: CanvasRenderingContext2D, ch: string, ox: number, oy: number, w: number, h: number, t: number) {
  const g = t * 0.62; // gap between segments
  const half = h / 2;
  const on = SEGMENTS[ch] ?? SEGMENTS['8'].map(() => 0);
  const segs: [number, number, number, boolean][] = [
    [ox + g, oy, w - 2 * g, true], // a
    [ox + w, oy + g, half - 2 * g, false], // b
    [ox + w, oy + half + g, half - 2 * g, false], // c
    [ox + g, oy + h, w - 2 * g, true], // d
    [ox, oy + half + g, half - 2 * g, false], // e
    [ox, oy + g, half - 2 * g, false], // f
    [ox + g, oy + half, w - 2 * g, true], // g
  ];
  segs.forEach(([x, y, len, hor], i) => {
    lit(ctx, !!on[i]);
    segment(ctx, x, y, len, t, hor);
  });
}

/** Lit segments glow softly; unlit ones are only just visible behind the mirror. */
function lit(ctx: CanvasRenderingContext2D, on: boolean) {
  ctx.fillStyle = on ? '#ffffff' : 'rgba(255,255,255,0.07)';
  ctx.shadowColor = on ? 'rgba(255,255,255,0.55)' : 'transparent';
  ctx.shadowBlur = on ? 5 : 0;
}

function drawFace(ctx: CanvasRenderingContext2D, hhmm: string, colon: boolean) {
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, CW, CH);

  const h = CH * 0.6;
  const w = h * 0.52;
  const t = h * 0.07; // slim segments, as on a mirror LED clock
  const oy = (CH - h) / 2 - CH * 0.03;
  const step = w + CW * 0.07;
  const colonGap = CW * 0.13;
  const total = 4 * w + 2 * (step - w) + colonGap;
  let x = (CW - total) / 2;
  const xs: number[] = [];
  for (let i = 0; i < 4; i++) {
    xs.push(x);
    x += i === 1 ? w + colonGap : step;
  }
  const digits = hhmm.replace(':', '');
  xs.forEach((dx, i) => digit(ctx, digits[i], dx, oy, w, h, t));

  // Colon
  const cx = (xs[1] + w + xs[2]) / 2;
  lit(ctx, colon);
  for (const fy of [0.3, 0.7]) {
    ctx.beginPath();
    ctx.arc(cx, oy + h * fy, t * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }

  // Alarm icon under the colon: a small bell-clock outline
  const ay = oy + h + CH * 0.1;
  const r = CH * 0.032;
  ctx.shadowBlur = 6;
  ctx.shadowColor = 'rgba(255,255,255,0.7)';
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = r * 0.28;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, ay, r, 0, Math.PI * 2);
  ctx.moveTo(cx, ay - r * 0.55);
  ctx.lineTo(cx, ay);
  ctx.lineTo(cx + r * 0.4, ay + r * 0.25);
  ctx.moveTo(cx - r * 1.05, ay - r * 0.75);
  ctx.arc(cx - r * 0.9, ay - r * 0.95, r * 0.35, Math.PI * 0.9, Math.PI * 1.9);
  ctx.moveTo(cx + r * 0.75, ay - r * 1.25);
  ctx.arc(cx + r * 0.9, ay - r * 0.95, r * 0.35, Math.PI * 1.1, Math.PI * 2.1);
  ctx.moveTo(cx - r * 0.7, ay + r * 0.75);
  ctx.lineTo(cx - r * 0.95, ay + r * 1.1);
  ctx.moveTo(cx + r * 0.7, ay + r * 0.75);
  ctx.lineTo(cx + r * 0.95, ay + r * 1.1);
  ctx.stroke();
}

/** A rounded rectangle in the XY plane, with UVs spanning 0..1 across it. */
function roundedPanel(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ShapeGeometry(s, 8);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  uv.needsUpdate = true;
  return geo;
}

function hhmmNow() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function DigitalClock({ position }: { position: [number, number, number] }) {
  const { ctx, tex } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = CW;
    canvas.height = CH;
    const ctx = canvas.getContext('2d')!;
    drawFace(ctx, hhmmNow(), true);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return { ctx, tex };
  }, []);

  const caseMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#141518', roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.45 }),
    [],
  );
  // Dark mirror glass: reflects the room faintly; the digits shine through as emission.
  const mirrorMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#3a3d42',
        metalness: 1,
        roughness: 0.07,
        emissive: LED,
        emissiveMap: tex,
        emissiveIntensity: 1.45,
        envMapIntensity: 2.2,
      }),
    [tex],
  );
  const buttonMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#0d0e10', roughness: 0.4 }), []);
  const panelGeo = useMemo(() => roundedPanel(PANEL_W, PANEL_H, 0.012), []);

  useEffect(
    () => () => {
      tex.dispose();
      caseMat.dispose();
      mirrorMat.dispose();
      buttonMat.dispose();
      panelGeo.dispose();
    },
    [tex, caseMat, mirrorMat, buttonMat, panelGeo],
  );

  /*
   * Hover close-up, with hysteresis so it cannot flicker:
   *  - entering needs the pointer to rest on the clock for a moment (passing over does nothing);
   *  - once the camera is in, a pointer-out does not end it (the clock grows and moves under
   *    the pointer while the camera travels). Instead it ends when the pointer leaves a margin
   *    around the clock as it now appears on screen;
   *  - after leaving, a short pause before it can start again, while the camera flies back.
   */
  const group = useRef<THREE.Group>(null!);
  const hover = useRef({ over: false, timer: 0, enteredAt: 0, leftAt: -1e9 });
  const corners = useMemo(
    () =>
      [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => new THREE.Vector3((x * CLOCK_W) / 2, (y * CLOCK_H) / 2, (z * D) / 2)))),
    [],
  );
  const tmp = useMemo(() => new THREE.Vector3(), []);

  const enter = () => {
    const h = hover.current;
    h.over = true;
    document.body.style.cursor = 'zoom-in';
    const st = useLibrary.getState();
    if (st.focus === 'clock' || st.mode !== 'library') return;
    clearTimeout(h.timer);
    const wait = Math.max(140, 650 - (performance.now() - h.leftAt));
    h.timer = window.setTimeout(() => {
      const now = useLibrary.getState();
      if (!h.over || now.mode !== 'library' || now.focus === 'clock') return;
      h.enteredAt = performance.now();
      now.setFocus('clock');
    }, wait);
  };
  const leave = () => {
    const h = hover.current;
    h.over = false;
    clearTimeout(h.timer);
    document.body.style.cursor = '';
  };
  useEffect(() => () => clearTimeout(hover.current.timer), []);

  // Redraw only when the shown time or the colon changes (twice a second at most).
  const shown = useRef('');
  useFrame(({ camera, pointer }) => {
    const st = useLibrary.getState();
    const h = hover.current;
    if (st.focus === 'clock' && group.current) {
      if (st.mode !== 'library') {
        st.setFocus(null);
      } else if (performance.now() - h.enteredAt > 900) {
        // The clock's bounds on screen, in the same -1..1 units as the pointer.
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (const c of corners) {
          tmp.copy(c);
          group.current.localToWorld(tmp).project(camera);
          x0 = Math.min(x0, tmp.x);
          x1 = Math.max(x1, tmp.x);
          y0 = Math.min(y0, tmp.y);
          y1 = Math.max(y1, tmp.y);
        }
        const mx = (x1 - x0) * 0.35 + 0.04;
        const my = (y1 - y0) * 0.5 + 0.06;
        if (pointer.x < x0 - mx || pointer.x > x1 + mx || pointer.y < y0 - my || pointer.y > y1 + my) {
          h.leftAt = performance.now();
          h.over = false;
          document.body.style.cursor = '';
          st.setFocus(null);
        }
      }
    }

    const d = new Date();
    const colon = d.getMilliseconds() < 700;
    const key = hhmmNow() + (colon ? ':' : ' ');
    if (key === shown.current) return;
    shown.current = key;
    drawFace(ctx, key.slice(0, 5), colon);
    tex.needsUpdate = true;
  });

  return (
    <group ref={group} position={position} onPointerOver={enter} onPointerOut={leave}>
      <RoundedBox args={[CLOCK_W, CLOCK_H, D]} radius={R} smoothness={4} material={caseMat} castShadow receiveShadow />
      <mesh geometry={panelGeo} material={mirrorMat} position={[0, 0, D / 2 + 0.0008]} />
      {/* Buttons along the top */}
      {[-0.13, -0.095, 0.095, 0.13].map((x) => (
        <mesh key={x} position={[x, CLOCK_H / 2 + 0.002, -0.008]} material={buttonMat}>
          <boxGeometry args={[0.022, 0.005, 0.012]} />
        </mesh>
      ))}
      <mesh position={[0, CLOCK_H / 2 + 0.002, -0.008]} material={buttonMat}>
        <boxGeometry args={[0.07, 0.005, 0.014]} />
      </mesh>
    </group>
  );
}
