/**
 * Turning a page with real fold geometry.
 *
 * Page space: u runs from the spine toward the page's free edge, v runs down the page.
 * dir = +1 turns the right page forward, dir = -1 turns the left page back.
 * The grabbed point starts at C = (w, gy) on the free edge and is now at P.
 * The crease is the perpendicular bisector of CP. The page outline is clipped
 * against it: "still" stays flat, "over" folds across and shows the next page.
 */
import { clamp } from './util.js';
import { pageRect } from './pages.js';

const SUB = 0.004; // spring substep, seconds
const NOFOLD = 0.5; // px: closer than this, the page is flat
const EXCLUDE = 'a, button, input, textarea, select, label, .print, .cap';

/* ───────────────────────── Geometry ───────────────────────── */

/** Page outline in (u, v): square at the spine, rounded at the outer corners. */
function outline(w, h, r, steps = 6) {
  const pts = [[0, 0]];
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (Math.PI / 2) * (i / steps);
    pts.push([w - r + r * Math.cos(a), r + r * Math.sin(a)]);
  }
  for (let i = 0; i <= steps; i++) {
    const a = (Math.PI / 2) * (i / steps);
    pts.push([w - r + r * Math.cos(a), h - r + r * Math.sin(a)]);
  }
  pts.push([0, h]);
  return pts;
}

/** Sutherland–Hodgman against one half-plane: keep points where nx·x + ny·y − c ≥ 0. */
function clipHalf(poly, nx, ny, c) {
  const out = [];
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const A = poly[i];
    const B = poly[(i + 1) % n];
    const sa = nx * A[0] + ny * A[1] - c;
    const sb = nx * B[0] + ny * B[1] - c;
    if (sa >= 0) out.push(A);
    if (sa >= 0 !== sb >= 0) {
      const t = sa / (sa - sb);
      out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]);
    }
  }
  return out;
}

const poly = (pts) => (pts.length < 3 ? 'polygon(0 0, 0 0, 0 0)' : `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}px ${y.toFixed(2)}px`).join(',')})`);

/* ───────────────────────── Turner ───────────────────────── */

/**
 * @param nb { els, pages, book, isOpen(), onSpread(i), onTurn(), setPan(pan) }
 */
export function createTurner(nb) {
  const { els, pages } = nb;
  const T = { active: null, queue: [], raf: 0, last: 0, down: null, lastClickTurn: 0, wheel: 0, wheelAt: 0 };

  const geo = () => nb.book.geo;
  const sx = () => geo().W / 2;

  /** Client px → #flat px. */
  const toFlat = (cx, cy) => {
    const r = els.flat.getBoundingClientRect();
    const g = geo();
    return [((cx - r.left) / r.width) * g.W, ((cy - r.top) / r.height) * g.H];
  };
  /** #flat px → page space for a given dir. */
  const toUV = (x, y, dir, rect) => ({ u: dir * (x - sx()), v: y - rect.y });

  /* ── Start, render, finish ── */

  function start(dir, to, gy, mode) {
    const from = pages.cur;
    if (to < 0 || to >= pages.total || to === from) return null;
    const g = geo();
    const side = dir > 0 ? 'R' : 'L';
    const r = pageRect(g, side);
    const fr = pageRect(g, dir > 0 ? 'L' : 'R');
    const cur = pages.get(from, side);
    const under = pages.get(to, side);
    const flap = pages.get(to, dir > 0 ? 'L' : 'R');
    els.tCurPaper.replaceChildren(cur);
    (dir > 0 ? els.slotR : els.slotL).replaceChildren(under);
    els.tFlapPaper.replaceChildren(flap);
    for (const node of [cur, under, flap]) pages.fit(node);
    for (const [node, rr] of [
      [els.tCur, r],
      [els.tFlap, fr],
    ]) {
      Object.assign(node.style, { left: `${rr.x}px`, top: `${rr.y}px`, width: `${rr.w}px`, height: `${rr.h}px` });
    }
    els.tFlap.style.transformOrigin = `${-fr.x}px ${-fr.y}px`;
    els.turn.classList.toggle('multi', Math.abs(to - from) > 1);
    els.turn.style.display = 'block';
    els.desk.classList.add('is-turning');
    const C = { u: r.w, v: clamp(gy, 0, r.h) };
    T.active = {
      dir, from, to, rect: r, fr, w: r.w, h: r.h, C,
      P: { u: C.u, v: C.v },
      V: { u: 0, v: 0 },
      target: { u: C.u, v: C.v },
      mode, over: false, t0: performance.now(),
      outline: outline(r.w, r.h, 2.2 * g.u),
    };
    loop();
    return T.active;
  }

  function render() {
    const a = T.active;
    const { dir, w, C, P, rect } = a;
    const s = sx();
    const y0 = rect.y;
    const du = P.u - C.u;
    const dv = P.v - C.v;
    const L = Math.hypot(du, dv);
    const toF = ([u, v]) => [s + dir * u, y0 + v];

    if (L < NOFOLD) {
      els.tCur.style.clipPath = 'none';
      for (const n of [els.tFlap, els.tCast, els.tCurl]) n.style.visibility = 'hidden';
      els.tDrop.style.filter = 'none';
      return;
    }
    for (const n of [els.tFlap, els.tCast, els.tCurl]) n.style.visibility = 'visible';

    const nu = du / L;
    const nv = dv / L;
    const Mu = (P.u + C.u) / 2;
    const Mv = (P.v + C.v) / 2;
    const c = nu * Mu + nv * Mv;
    // n points from C toward P, so (X − M)·n ≥ 0 is the spine side: "still".
    // The other side, holding C, is the part that folds "over".
    const stillUV = clipHalf(a.outline, nu, nv, c);
    const overUV = clipHalf(a.outline, -nu, -nv, -c);

    // The part still lying flat, in the current page's own coordinates.
    const local = ([u, v]) => [dir > 0 ? u : w - u, v];
    els.tCur.style.clipPath = poly(stillUV.map(local));

    // The flap: the next page's facing side, mirrored about the spine and reflected across the crease.
    const nx = dir * nu;
    const ny = nv;
    const M = toF([Mu, Mv]);
    const mn = M[0] * nx + M[1] * ny;
    const A = 1 - 2 * nx * nx;
    const B = 2 * nx * ny;
    const E = 1 - 2 * ny * ny;
    els.tFlap.style.transform = `matrix(${-A},${B},${-B},${E},${A * 2 * s + 2 * mn * nx},${-B * 2 * s + 2 * mn * ny})`;
    const overF = overUV.map(toF);
    els.tFlap.style.clipPath = poly(overF.map(([x, y]) => [2 * s - x - a.fr.x, y - a.fr.y]));

    // Shading, fading as the page lands.
    const progress = clamp((w - P.u) / (2 * w));
    const fade = Math.min(1, L / (0.12 * w)) * clamp((1 - progress) * 3.2);
    const air = 0.55 + 0.45 * Math.sin(Math.PI * progress);
    const big = geo().W * 2;

    // Cast shadow on the page underneath, along the crease, clipped to where the page lifted away.
    els.tCast.style.clipPath = poly(overF);
    const castW = Math.min(L * 0.5, w * 0.16);
    const th1 = Math.atan2(nx, -ny);
    Object.assign(els.tCastStrip.style, {
      width: `${big}px`,
      height: `${castW}px`,
      transform: `translate(${M[0]}px, ${M[1]}px) rotate(${th1}rad) translate(${-big / 2}px, 0)`,
      opacity: fade.toFixed(3),
    });

    // Curl highlight across the landed flap.
    const reflected = overF.map(([x, y]) => {
      const d = (x - M[0]) * nx + (y - M[1]) * ny;
      return [x - 2 * d * nx, y - 2 * d * ny];
    });
    els.tCurl.style.clipPath = poly(reflected);
    const curlW = Math.min(L * 0.5, w * 0.24);
    const th2 = Math.atan2(-nx, ny);
    Object.assign(els.tCurlStrip.style, {
      width: `${big}px`,
      height: `${curlW}px`,
      transform: `translate(${M[0]}px, ${M[1]}px) rotate(${th2}rad) translate(${-big / 2}px, 0)`,
      opacity: fade.toFixed(3),
    });

    // Drop shadow under the flap, strongest half way over.
    const k = air * Math.min(1, L / (0.1 * w)) * clamp((1 - progress) * 4);
    const u = geo().u;
    els.tDrop.style.filter = `drop-shadow(${(-dir * 0.5 * k * u).toFixed(2)}px ${(0.35 * k * u).toFixed(2)}px ${(1.4 * k * u).toFixed(2)}px rgba(30,20,8,${(0.42 * k).toFixed(3)}))`;
  }

  function finish() {
    const a = T.active;
    if (!a) return;
    T.active = null;
    els.pre.append(...els.tCurPaper.children, ...els.tFlapPaper.children);
    els.turn.style.display = 'none';
    els.turn.classList.remove('multi');
    els.desk.classList.remove('is-turning', 'is-peeking');
    const landed = a.over ? a.to : a.from;
    pages.show(landed);
    if (a.over) nb.onSpread(landed);
    if (T.queue.length && nb.isOpen()) {
      const d = T.queue.shift();
      stepBy(d, true);
    }
  }

  /* ── Spring ── */

  function physics(dt) {
    const a = T.active;
    const { w, h, C, P, V } = a;
    const free = a.mode === 'free';
    const k = free ? 105 * (T.queue.length ? 4 : 1) : 620;
    const z = free ? 0.82 : 0.86;
    const damp = 2 * z * Math.sqrt(k);
    const vmax = 9 * w;
    const rT = Math.hypot(C.u, C.v);
    const rB = Math.hypot(C.u, C.v - h);
    const n = Math.max(1, Math.ceil(dt / SUB));
    const step = dt / n;
    let tu = a.target.u;
    let tv = a.target.v;
    for (let i = 0; i < n; i++) {
      if (free) {
        const prog = clamp((w - P.u) / (2 * w));
        tu = a.over ? -w : w;
        tv = C.v - 0.05 * h * Math.sin(Math.PI * prog);
      }
      V.u += (k * (tu - P.u) - damp * V.u) * step;
      V.v += (k * (tv - P.v) - damp * V.v) * step;
      const sp = Math.hypot(V.u, V.v);
      if (sp > vmax) {
        V.u *= vmax / sp;
        V.v *= vmax / sp;
      }
      P.u += V.u * step;
      P.v += V.v * step;
      // Paper does not stretch: stay within reach of both ends of the spine, slapping back off the limit.
      for (const [ou, ov, rr] of [
        [0, 0, rT],
        [0, h, rB],
      ]) {
        const du = P.u - ou;
        const dv = P.v - ov;
        const d = Math.hypot(du, dv);
        if (d > rr && d > 0) {
          const ru = du / d;
          const rv = dv / d;
          P.u = ou + ru * rr;
          P.v = ov + rv * rr;
          const vr = V.u * ru + V.v * rv;
          if (vr > 0) {
            V.u -= 2.15 * vr * ru;
            V.v -= 2.15 * vr * rv;
          }
        }
      }
    }
    if (free) {
      const dist = Math.hypot(P.u - tu, P.v - tv);
      const speed = Math.hypot(V.u, V.v);
      if ((dist < 1 && speed < 25) || performance.now() - a.t0 > 4000) {
        P.u = tu;
        P.v = tv;
        return true;
      }
    }
    return false;
  }

  function loop() {
    if (T.raf) return;
    T.last = performance.now();
    const tick = (now) => {
      T.raf = 0;
      if (!T.active) return;
      const dt = Math.min(0.05, (now - T.last) / 1000);
      T.last = now;
      const done = physics(dt);
      render();
      if (done) {
        finish();
        if (!T.active) return;
      }
      T.raf = requestAnimationFrame(tick);
    };
    T.raf = requestAnimationFrame(tick);
  }

  /* ── Requests ── */

  /** Throw a page over from its bottom corner. */
  function throwPage(dir, to) {
    const g = geo();
    const r = pageRect(g, dir > 0 ? 'R' : 'L');
    const a = start(dir, to, r.h * 0.97, 'free');
    if (!a) return false;
    a.over = true;
    a.P.u -= 2;
    a.P.v -= 2;
    a.V.u = -1.6 * a.w;
    a.V.v = -0.35 * a.h;
    nb.onTurn();
    return true;
  }

  /** One spread (or, on phones, one page) in direction dir. */
  function stepBy(dir, fromQueue = false) {
    if (!nb.isOpen()) return;
    const a = T.active;
    if (a && !fromQueue) {
      if (a.mode === 'peek' && a.dir === dir) {
        a.mode = 'free';
        a.over = true;
        nb.onTurn();
        return;
      }
      if (a.mode === 'peek') {
        a.mode = 'free';
        a.over = false;
      }
      if (T.queue.length < 3) T.queue.push(dir);
      return;
    }
    const g = geo();
    if (g.narrow) {
      const pan = nb.book.pan;
      if (dir > 0 && pan === 0) return nb.setPan(1);
      if (dir < 0 && pan === 1) return nb.setPan(0);
      if (throwPage(dir, pages.cur + dir)) nb.setPan(dir > 0 ? 0 : 1);
      return;
    }
    throwPage(dir, pages.cur + dir);
  }

  /** Go straight to spread n: one turn, the pages between going over together. */
  function jump(n) {
    if (!nb.isOpen() || T.active) return;
    n = clamp(n, 0, pages.total - 1);
    if (n === pages.cur) return;
    if (Math.abs(n - pages.cur) === 1) return stepBy(Math.sign(n - pages.cur));
    const dir = Math.sign(n - pages.cur);
    if (throwPage(dir, n) && geo().narrow) nb.setPan(dir > 0 ? 0 : 1);
  }

  /** Close mid-turn: land at once. */
  function snap() {
    T.queue.length = 0;
    const a = T.active;
    if (!a) return;
    if (a.mode !== 'free') a.over = false;
    cancelAnimationFrame(T.raf);
    T.raf = 0;
    finish();
  }

  /* ── Input ── */

  /** Which bottom corner (if any) a flat point is near: returns dir or 0. */
  function cornerAt(x, y) {
    const g = geo();
    const R = 0.06 * g.W;
    const rr = pageRect(g, 'R');
    const lr = pageRect(g, 'L');
    if (Math.hypot(x - (rr.x + rr.w), y - (rr.y + rr.h)) < R && pages.cur < pages.total - 1) return 1;
    if (Math.hypot(x - lr.x, y - (lr.y + lr.h)) < R && pages.cur > 0) return -1;
    return 0;
  }

  function release(a) {
    a.mode = 'free';
    a.over = a.P.u + a.V.u * 0.16 < 0;
    if (a.over) nb.onTurn();
  }

  function onDown(e) {
    if (!nb.isOpen() || e.button !== 0) return;
    if (e.target.closest(EXCLUDE)) return;
    const pageEl = e.target.closest('.page');
    if (!pageEl) return;
    const [x, y] = toFlat(e.clientX, e.clientY);
    T.down = { id: e.pointerId, cx: e.clientX, cy: e.clientY, x, y, side: pageEl.dataset.side, dragging: false, type: e.pointerType };
  }

  function onMove(e) {
    if (!nb.isOpen()) return;
    const g = geo();
    const [x, y] = toFlat(e.clientX, e.clientY);
    const d = T.down;
    if (d && d.id === e.pointerId) {
      if (!d.dragging && Math.hypot(e.clientX - d.cx, e.clientY - d.cy) > 5) {
        d.dragging = true;
        if (!g.narrow) {
          const dir = d.side === 'R' ? 1 : -1;
          const r = pageRect(g, d.side);
          let a = T.active;
          if (a && a.mode === 'peek' && a.dir === dir) {
            // The peel already follows the pointer, so keep following it directly.
            a.mode = 'held';
            a.grab = { u: 0, v: 0 };
          } else if (!a) {
            const corner = cornerAt(d.x, d.y) === dir;
            const pv = d.y - r.y;
            a = start(dir, pages.cur + dir, corner ? r.h : pv, 'held');
            if (a) {
              const p0 = toUV(d.x, d.y, dir, r);
              a.grab = { u: a.C.u - p0.u, v: a.C.v - p0.v };
            }
          } else a = null;
          d.held = a;
        }
      }
      if (d.dragging && d.held && T.active === d.held) {
        const a = d.held;
        const p = toUV(x, y, a.dir, a.rect);
        a.target = { u: p.u + a.grab.u, v: p.v + a.grab.v };
      }
      return;
    }
    // Hovering a bottom corner peels the page up a little.
    if (e.pointerType !== 'mouse' || g.narrow) return;
    const a = T.active;
    if (a && a.mode !== 'peek') return;
    const dir = cornerAt(x, y);
    if (dir) {
      let p = a;
      if (p && p.dir !== dir) {
        release(p);
        return;
      }
      if (!p) {
        const r = pageRect(g, dir > 0 ? 'R' : 'L');
        p = start(dir, pages.cur + dir, r.h, 'peek');
        if (!p) return;
      }
      els.desk.classList.add('is-peeking');
      const q = toUV(x, y, dir, p.rect);
      p.target = { u: Math.min(p.C.u, q.u), v: Math.min(p.C.v, q.v) };
    } else if (a) {
      els.desk.classList.remove('is-peeking');
      release(a);
    }
  }

  function onUp(e) {
    const d = T.down;
    if (!d || d.id !== e.pointerId) return;
    T.down = null;
    if (!d.dragging) return;
    T.suppressClick = true;
    setTimeout(() => (T.suppressClick = false), 0);
    if (d.held && T.active === d.held) return release(d.held);
    // Phones: a horizontal swipe moves one page.
    const dx = e.clientX - d.cx;
    const dy = e.clientY - d.cy;
    if (geo().narrow && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) stepBy(dx < 0 ? 1 : -1);
  }

  function onClick(e) {
    if (!nb.isOpen() || T.suppressClick || e.detail > 1) return;
    if (e.target.closest(EXCLUDE)) return;
    if (!e.target.closest('.page')) return;
    const g = geo();
    if (g.narrow) return; // phones: edge taps are handled on the whole desk (see edgeTap)
    const [x, y] = toFlat(e.clientX, e.clientY);
    const dir = cornerAt(x, y) || (T.active?.mode === 'peek' ? T.active.dir : 0);
    if (!dir) return;
    T.lastClickTurn = performance.now();
    stepBy(dir);
  }

  function onDbl(e) {
    if (!nb.isOpen()) return;
    if (e.target.closest(EXCLUDE)) return;
    const pageEl = e.target.closest('.page');
    if (!pageEl) return;
    window.getSelection()?.removeAllRanges();
    if (performance.now() - T.lastClickTurn < 500) return;
    if (geo().narrow) return stepBy(1);
    stepBy(pageEl.dataset.side === 'R' ? 1 : -1);
  }

  function onWheel(e) {
    if (!nb.isOpen()) return;
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const now = performance.now();
    if (now - T.wheelAt > 300) T.wheel = 0;
    T.wheelAt = now;
    T.wheel += e.deltaX;
    if (Math.abs(T.wheel) > 50 && now - (T.wheelTurn ?? 0) > 450) {
      T.wheelTurn = now;
      stepBy(T.wheel > 0 ? 1 : -1);
      T.wheel = 0;
    }
  }

  els.flat.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  els.flat.addEventListener('click', onClick);
  els.flat.addEventListener('dblclick', onDbl);
  els.desk.addEventListener('wheel', onWheel, { passive: false });

  /** Phones: a tap near either screen edge moves one page. Returns true if it did. */
  function edgeTap(clientX) {
    const g = geo();
    if (!g.narrow || !nb.isOpen() || T.suppressClick) return false;
    const dir = clientX < g.vw * 0.18 ? -1 : clientX > g.vw * 0.82 ? 1 : 0;
    if (!dir) return false;
    T.lastClickTurn = performance.now();
    stepBy(dir);
    return true;
  }

  return {
    edgeTap,
    next: () => stepBy(1),
    prev: () => stepBy(-1),
    jump,
    snap,
    busy: () => !!T.active,
    destroy() {
      cancelAnimationFrame(T.raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    },
  };
}
