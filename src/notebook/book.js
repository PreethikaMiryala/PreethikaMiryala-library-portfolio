/**
 * The notebook as an object: geometry, the opening pose, the shut-book drawing,
 * the name stamp homography and the alpha hit test.
 *
 * One function pose(t) describes the whole open/close motion for t in [0, 1];
 * draw() applies it. close() runs the same pose backwards.
 */
import { clamp, lerp, easeInOutCubic, sineInOut, tween, reducedMotion } from './util.js';

/* ───────────────────────── Open-book geometry (fractions of the box) ───────────────────────── */

export const G = {
  left: { x: 0.15505, y: 0.0681, w: 0.34495, h: 0.79965 },
  right: { x: 0.5, y: 0.0681, w: 0.34495, h: 0.79965 },
  spine: 0.5,
  whole: { x: 0.13936, y: 0.05766, w: 0.72129, h: 0.82118 },
  shut: { x: 0.31678, y: 0.047, w: 0.36529, h: 0.84098 },
  coverCentre: { x: 0.5, y: 0.4675 },
  // Title area on the shut cover, TL TR BR BL, in box fractions.
  title: [
    [0.33527, 0.67557],
    [0.62427, 0.67557],
    [0.62427, 0.7536],
    [0.33527, 0.7536],
  ],
};

/** Cover colours. base/hi/lo shade the board, band is the elastic, ink the name. */
export const COVERS = {
  black: { base: '#1c1d22', hi: '#30323a', lo: '#0b0c0f', band: '#101013', ink: '#ece5d2' },
  navy: { base: '#1e2b4b', hi: '#304370', lo: '#0f1830', band: '#0c1222', ink: '#eee7d4' },
  red: { base: '#8c2a23', hi: '#ad3d31', lo: '#5a1712', band: '#2a0b09', ink: '#f6eddb' },
  green: { base: '#1f4636', hi: '#2f604b', lo: '#11291f', band: '#0b1a13', ink: '#eee8d6' },
  tan: { base: '#b08657', hi: '#c9a26f', lo: '#7f5c34', band: '#3b2a17', ink: '#fbf5e8' },
};

export const SIZES = { small: 180, medium: 250, large: 340 };

/**
 * The shut book in model units. The cover is 0.8 tall so that, seen flat,
 * it fills 80% of its square drawing box. Aspect follows G.shut (w/h = 0.65154).
 */
const M = { h: 0.8, w: 0.8 * 0.65154, th: 0.05, r: 0.032, D: 4.2, board: 0.0075 };
M.ribbonX = -M.w * 0.15;
M.ribbonW = 0.022;
M.ribbonL = 0.07;
M.bandX = M.w / 2 - 0.07;
M.bandW = 0.03;
/** Desk view: looking down at ~56°, so the book is tilted 34° away from facing the camera. */
const REST_TILT = (34 * Math.PI) / 180;

/** Title area in cover fractions (u across, v down), derived from G.title and G.shut. */
const TITLE_UV = G.title.map(([x, y]) => [(x - G.shut.x) / G.shut.w, (y - G.shut.y) / G.shut.h]);

/* ───────────────────────── Homography: a 500×90 box onto four corners ───────────────────────── */

const STAMP_W = 500;
const STAMP_H = 90;

/** Solve A·x = b (n×n) by Gaussian elimination with partial pivoting. */
function solve(A, b) {
  const n = b.length;
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]];
    [b[c], b[piv]] = [b[piv], b[c]];
    const d = A[c][c] || 1e-12;
    for (let r = c + 1; r < n; r++) {
      const k = A[r][c] / d;
      if (!k) continue;
      for (let j = c; j < n; j++) A[r][j] -= k * A[c][j];
      b[r] -= k * b[c];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = b[r];
    for (let j = r + 1; j < n; j++) s -= A[r][j] * x[j];
    x[r] = s / (A[r][r] || 1e-12);
  }
  return x;
}

/**
 * CSS matrix3d that maps the w×h box (origin top-left) onto dst = [TL, TR, BR, BL].
 */
export function quad(dst, w = STAMP_W, h = STAMP_H) {
  const src = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const A = [];
  const b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const [X, Y] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -x * X, -y * X]);
    b.push(X);
    A.push([0, 0, 0, x, y, 1, -x * Y, -y * Y]);
    b.push(Y);
  }
  const h8 = solve(A, b);
  const v = (n) => (Math.abs(n) < 1e-12 ? 0 : +n.toFixed(10));
  const [h0, h1, h2, h3, h4, h5, h6, h7] = h8.map(v);
  return `matrix3d(${h0},${h3},0,${h6},${h1},${h4},0,${h7},0,0,1,0,${h2},${h5},0,1)`;
}

/* ───────────────────────── Drawing the shut book ───────────────────────── */

/** Rounded-rectangle outline centred on 0, y up, clockwise from the top-left. */
function roundRect(w, h, r, steps = 6) {
  const pts = [];
  const corners = [
    [w / 2 - r, h / 2 - r, Math.PI / 2, 0],
    [w / 2 - r, -h / 2 + r, 0, -Math.PI / 2],
    [-w / 2 + r, -h / 2 + r, -Math.PI / 2, -Math.PI],
    [-w / 2 + r, h / 2 - r, Math.PI, Math.PI / 2],
  ];
  for (const [cx, cy, a0, a1] of corners) {
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  return pts;
}

/** Perspective camera for a drawing box of `size` px, book tilted by `a` radians. */
function projector(size, a) {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  return (x, y, z) => {
    const yr = y * ca + z * sa;
    const zr = -y * sa + z * ca;
    const k = (size * (M.D - M.th)) / (M.D - zr);
    return [size / 2 + x * k, size / 2 - yr * k];
  };
}

let grain = null;
function grainCanvas() {
  if (grain) return grain;
  grain = document.createElement('canvas');
  grain.width = grain.height = 96;
  const g = grain.getContext('2d');
  const img = g.createImageData(96, 96);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 28;
  }
  g.putImageData(img, 0, 0);
  return grain;
}

export function grainUrl() {
  return grainCanvas().toDataURL();
}

function path(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

/**
 * Draw the shut book into a square canvas of `size` px.
 * `a` is the tilt (0 = facing the camera), `lift` 0..1 fades the desk shadow.
 */
export function drawClosed(ctx, size, a, lift, pal) {
  const P = projector(size, a);
  ctx.clearRect(0, 0, size, size);
  const outline = roundRect(M.w, M.h, M.r);
  const at = (pts, z) => pts.map(([x, y]) => P(x, y, z));

  // Desk shadow. Kept below alpha 150 so it never counts as part of the book.
  const sa = 0.5 * (1 - lift);
  if (sa > 0.01) {
    ctx.save();
    ctx.shadowColor = `rgba(0,0,0,${sa})`;
    ctx.shadowBlur = size * (0.045 + lift * 0.08);
    ctx.shadowOffsetX = 10000;
    ctx.shadowOffsetY = size * 0.018 * Math.sin(a + 0.2);
    ctx.fillStyle = '#000';
    path(ctx, at(outline, 0).map(([x, y]) => [x - 10000, y]));
    ctx.fill();
    ctx.restore();
  }

  // Board, page block and board again, stacked up to the cover.
  const pageOutline = outline.map(([x, y]) => [
    x < -M.w / 2 + 0.03 ? x + 0.022 : x - Math.sign(x) * 0.012,
    y - Math.sign(y) * 0.012,
  ]);
  const N = 14;
  for (let i = 0; i <= N; i++) {
    const z = (M.th * i) / N;
    ctx.fillStyle = pal.lo;
    path(ctx, at(outline, z));
    ctx.fill();
    if (z > M.board && z < M.th - M.board) {
      ctx.fillStyle = i % 2 ? '#e6dcc4' : '#d6caae';
      path(ctx, at(pageOutline, z));
      ctx.fill();
    }
  }

  // Elastic band where it wraps over the bottom edge.
  const bx0 = M.bandX - M.bandW / 2;
  const bx1 = M.bandX + M.bandW / 2;
  ctx.fillStyle = pal.band;
  path(ctx, [P(bx0, -M.h / 2, M.th + 0.002), P(bx1, -M.h / 2, M.th + 0.002), P(bx1, -M.h / 2 - 0.002, 0), P(bx0, -M.h / 2 - 0.002, 0)]);
  ctx.fill();

  // Ribbon bookmark poking out of the bottom edge.
  const rx = M.ribbonX;
  const rw = M.ribbonW / 2;
  const y0 = -M.h / 2 + 0.03;
  const y1 = -M.h / 2 - M.ribbonL;
  const rib = [P(rx - rw, y0, M.th * 0.5), P(rx + rw, y0, M.th * 0.5), P(rx + rw + 0.004, y1, 0), P(rx + 0.004, y1 + 0.016, 0), P(rx - rw + 0.004, y1, 0)];
  const rg = ctx.createLinearGradient(rib[0][0], 0, rib[1][0], 0);
  rg.addColorStop(0, '#8f1d17');
  rg.addColorStop(0.5, '#c4372b');
  rg.addColorStop(1, '#8f1d17');
  ctx.fillStyle = rg;
  path(ctx, rib);
  ctx.fill();

  // Cover face.
  const face = at(outline, M.th);
  const tl = P(-M.w / 2, M.h / 2, M.th);
  const br = P(M.w / 2, -M.h / 2, M.th);
  const cg = ctx.createLinearGradient(tl[0], tl[1], br[0], br[1]);
  cg.addColorStop(0, pal.hi);
  cg.addColorStop(0.45, pal.base);
  cg.addColorStop(1, pal.lo);
  ctx.fillStyle = cg;
  path(ctx, face);
  ctx.fill();
  ctx.save();
  path(ctx, face);
  ctx.clip();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = ctx.createPattern(grainCanvas(), 'repeat');
  ctx.fillRect(0, 0, size, size);
  ctx.globalAlpha = 1;
  // Hinge groove near the spine.
  const gx = -M.w / 2 + 0.05;
  ctx.lineWidth = Math.max(1, size * 0.004);
  ctx.strokeStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.moveTo(...P(gx, M.h / 2, M.th));
  ctx.lineTo(...P(gx, -M.h / 2, M.th));
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.beginPath();
  ctx.moveTo(...P(gx + 0.006, M.h / 2, M.th));
  ctx.lineTo(...P(gx + 0.006, -M.h / 2, M.th));
  ctx.stroke();
  ctx.restore();
  ctx.lineWidth = Math.max(1, size * 0.003);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  path(ctx, face);
  ctx.stroke();

  // Elastic band over the cover, rounded with a soft highlight.
  const band = [P(bx0, M.h / 2, M.th + 0.002), P(bx1, M.h / 2, M.th + 0.002), P(bx1, -M.h / 2, M.th + 0.002), P(bx0, -M.h / 2, M.th + 0.002)];
  const bg = ctx.createLinearGradient(band[0][0], 0, band[1][0], 0);
  bg.addColorStop(0, 'rgba(0,0,0,0.55)');
  bg.addColorStop(0.35, pal.band);
  bg.addColorStop(0.55, 'rgba(255,255,255,0.10)');
  bg.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = pal.band;
  path(ctx, band);
  ctx.fill();
  ctx.fillStyle = bg;
  path(ctx, band);
  ctx.fill();
}

/** Title-area corners (TL TR BR BL) in drawing-box px for a given tilt. */
function titleCorners(size, a) {
  const P = projector(size, a);
  return TITLE_UV.map(([u, v]) => P(-M.w / 2 + u * M.w, M.h / 2 - v * M.h, M.th + 0.002));
}

/* ───────────────────────── The book ───────────────────────── */

/**
 * @param els   the notebook's DOM nodes (desk, dim, book, lift, canvas, stamp, flat, leaf, front, back, tailShut, ribbonTail)
 * @param opts  { cover, size, onState(state) }
 */
export function createBook(els, opts) {
  const book = {
    t: 0,
    state: 'shut',
    hover: 0,
    pan: 0,
    cover: opts.cover,
    size: opts.size,
    geo: null,
    R: 1,
    anim: null,
    hoverAnim: null,
  };

  const hit = document.createElement('canvas');
  hit.width = hit.height = 125;
  const hctx = hit.getContext('2d', { willReadFrequently: true });
  const ctx = els.canvas.getContext('2d');
  let drawn = '';

  /** Screen geometry for the current window. */
  book.geometry = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const narrow = vw < 700;
    let W;
    let H;
    if (narrow) {
      W = Math.min((0.93 * vw) / G.right.w, (1.5 * vh) / 0.84);
      H = W / 1.5;
    } else {
      H = Math.min(1.05 * vh, (0.94 * vw) / 0.74 / 1.5);
      W = 1.5 * H;
    }
    const left = (vw - W) / 2;
    const pageMid = G.right.y + G.right.h / 2;
    const top = narrow ? vh / 2 - pageMid * H : (vh - H) / 2;
    const box = SIZES[book.size] ?? SIZES.medium;
    // Cover centre inside #flat when the cover lies shut on the right half.
    const leafCx = G.spine + G.shut.w / 2;
    const slide0 = (G.coverCentre.x - leafCx) * W;
    const s1 = (G.shut.h * H) / (0.8 * box);
    // Narrow screens: bring the left (pan 0) or right (pan 1) page under the viewport centre.
    const panX = (pan) => (0.5 - lerp(G.left.x + G.left.w / 2, G.right.x + G.right.w / 2, pan)) * W;
    return {
      vw, vh, narrow, W, H, left, top, u: W / 100, box, slide0, s1, panX,
      leafCx: leafCx * W,
      leafCy: G.coverCentre.y * H,
      c0x: vw / 2,
      c0y: vh / 2,
      c1x: left + G.coverCentre.x * W,
      c1y: top + G.coverCentre.y * H,
    };
  };

  /** Everything about the book at time t. */
  book.pose = (t) => {
    const g = book.geo;
    const p = easeInOutCubic(clamp(t / 0.52));
    const f = sineInOut(clamp((t - 0.42) / 0.58));
    const h = book.hover * (1 - clamp(p / 0.3));
    const cx = lerp(g.c0x, g.c1x, p);
    const cy = lerp(g.c0y, g.c1y, p) - Math.sin(Math.PI * p) * 0.04 * g.H;
    const S = Math.pow(g.s1, p);
    const tilt = REST_TILT * (1 - Math.min(1, p / 0.9));
    const pan = g.narrow ? g.panX(book.pan) : 0;
    return {
      t, p, f, h, cx, cy, S, tilt,
      dim: 0.5 * p,
      bookVisible: p < 1,
      flatOpacity: p >= 1 ? 1 : clamp((p - 0.9) / 0.1),
      flatK: S / g.s1,
      flatDx: cx - g.c1x,
      flatDy: cy - g.c1y,
      slide: g.slide0 * (1 - f) + pan * f,
      leaf: -180 * f,
      shade: 1 - Math.sin(Math.PI * f) * 0.3,
      tailShut: 1 - clamp(f / 0.22),
      ribbon: clamp((f - 0.5) / 0.4),
    };
  };

  /** Book-box px → screen px, with the hover pose folded in. */
  const toScreen = (q, bx, by) => {
    const box = book.geo.box;
    const s = q.S * (1 + 0.035 * q.h);
    const r = (-q.h * Math.PI) / 180;
    const dx = (bx - box / 2) * s;
    const dy = (by - box / 2) * s;
    return [q.cx + dx * Math.cos(r) - dy * Math.sin(r), q.cy - 4 * q.h + dx * Math.sin(r) + dy * Math.cos(r)];
  };

  const setCanvas = (R) => {
    const g = book.geo;
    book.R = R;
    const css = g.box * R;
    const px = Math.min(2048, Math.round(css * Math.min(2, window.devicePixelRatio || 1)));
    els.lift.style.width = els.lift.style.height = `${css}px`;
    els.lift.style.transform = `scale(${1 / R})`;
    els.canvas.width = els.canvas.height = px;
    drawn = '';
  };

  book.draw = () => {
    const q = book.pose(book.t);
    const g = book.geo;
    els.dim.style.opacity = q.dim.toFixed(4);

    // Shut book on its lift-off path.
    const bs = els.book.style;
    bs.visibility = q.bookVisible ? 'visible' : 'hidden';
    if (q.bookVisible) {
      bs.width = bs.height = `${g.box}px`;
      bs.transform = `translate(${q.cx - g.box / 2}px, ${q.cy - g.box / 2 - 4 * q.h}px) rotate(${-q.h}deg) scale(${q.S * (1 + 0.035 * q.h)})`;
      const key = `${q.tilt.toFixed(4)}|${q.p.toFixed(3)}|${book.cover}|${els.canvas.width}`;
      if (key !== drawn) {
        drawn = key;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        drawClosed(ctx, els.canvas.width, q.tilt, q.p, COVERS[book.cover]);
      }
      const corners = titleCorners(g.box, q.tilt).map(([x, y]) => toScreen(q, x, y));
      els.stamp.style.visibility = 'visible';
      els.stamp.style.transform = quad(corners);
    } else {
      els.stamp.style.visibility = 'hidden';
    }

    // Flat open book.
    const fs = els.flat.style;
    fs.opacity = String(q.flatOpacity);
    fs.visibility = q.flatOpacity > 0 ? 'visible' : 'hidden';
    fs.transformOrigin = `${g.leafCx}px ${g.leafCy}px`;
    fs.transform = `translate(${q.slide + q.flatDx}px, ${q.flatDy}px) scale(${q.flatK})`;
    fs.perspectiveOrigin = `${g.W / 2 - q.slide}px ${g.H * G.coverCentre.y}px`;
    els.leaf.style.transform = `rotateY(${q.leaf}deg)`;
    const shade = q.shade < 0.999 ? `brightness(${q.shade.toFixed(4)})` : 'none';
    els.front.style.filter = shade;
    els.back.style.filter = shade;
    els.tailShut.style.opacity = q.tailShut.toFixed(4);
    els.ribbonTail.style.opacity = q.ribbon.toFixed(4);
  };

  /** Recompute geometry; call on resize and when the size preference changes. */
  book.layout = () => {
    book.geo = book.geometry();
    setCanvas(book.state === 'shut' ? 1 : book.geo.s1);
    // The hit mask is the resting pose, drawn once per cover/size.
    drawClosed(hctx, 125, REST_TILT, 0, COVERS[book.cover]);
    book.draw();
  };

  book.setCover = (name) => {
    if (!COVERS[name]) return;
    book.cover = name;
    drawClosed(hctx, 125, REST_TILT, 0, COVERS[name]);
    drawn = '';
    book.draw();
  };

  book.setSize = (name) => {
    if (!SIZES[name]) return;
    book.size = name;
    book.layout();
  };

  const setState = (s) => {
    book.state = s;
    opts.onState?.(s);
  };

  book.open = () => {
    if (book.state !== 'shut') return Promise.resolve();
    setState('moving');
    setCanvas(book.geo.s1);
    const from = book.t;
    const ms = reducedMotion() ? 1 : 1000 * (1 - from);
    book.anim = tween(ms, (k) => {
      book.t = lerp(from, 1, k);
      book.draw();
    });
    return book.anim.done.then(() => {
      book.t = 1;
      book.draw();
      setState('open');
    });
  };

  book.close = () => {
    if (book.state !== 'open') return Promise.resolve();
    setState('moving');
    const from = book.t;
    const ms = reducedMotion() ? 1 : 850 * from;
    book.anim = tween(ms, (k) => {
      book.t = lerp(from, 0, k);
      book.draw();
    });
    return book.anim.done.then(() => {
      book.t = 0;
      setCanvas(1);
      book.draw();
      setState('shut');
    });
  };

  /** Hover lift, 160ms ease-out, applied through draw() so the stamp follows. */
  book.setHover = (on) => {
    const target = on ? 1 : 0;
    if (book.hover === target && !book.hoverAnim) return;
    book.hoverAnim?.cancel();
    const from = book.hover;
    const easeOut = (k) => 1 - Math.pow(1 - k, 3);
    book.hoverAnim = tween(160 * Math.abs(target - from), (k) => {
      book.hover = lerp(from, target, easeOut(k));
      if (book.state === 'shut') book.draw();
    });
    book.hoverAnim.done.then(() => (book.hoverAnim = null));
  };

  /** True when a screen point lands on the shut book itself (alpha > 150), not its shadow. */
  book.onBook = (clientX, clientY) => {
    if (book.state !== 'shut') return false;
    const q = book.pose(book.t);
    const s = q.S * (1 + 0.035 * q.h);
    const box = book.geo.box;
    const bx = (clientX - q.cx) / s + box / 2;
    const by = (clientY - (q.cy - 4 * q.h)) / s + box / 2;
    const hx = Math.floor((bx / box) * 125);
    const hy = Math.floor((by / box) * 125);
    if (hx < 0 || hy < 0 || hx >= 125 || hy >= 125) return false;
    return hctx.getImageData(hx, hy, 1, 1).data[3] > 150;
  };

  book.destroy = () => {
    book.anim?.cancel();
    book.hoverAnim?.cancel();
  };

  return book;
}

/** Model → layout helpers shared with the flat (DOM) book, so both match at the hand-off. */
export const MODEL = M;
export const STAMP = { w: STAMP_W, h: STAMP_H, uv: TITLE_UV };
