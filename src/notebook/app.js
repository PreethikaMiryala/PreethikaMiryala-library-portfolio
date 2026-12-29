/**
 * Wires the notebook together: builds the DOM, then connects the book (open/close),
 * the pages and the page turns to pointer and keyboard input.
 *
 *   click the shut book → open()      Escape or a click on the desk → close()
 *   when already shut, Escape or a desk click leaves (opts.onExit)
 */
import { el, prefs, tween, lerp } from './util.js';
import { createBook, COVERS, SIZES, quad, STAMP, grainUrl } from './book.js';
import { createPages, layoutSpreads } from './pages.js';
import { createTurner } from './turn.js';
import './css/app.css';

const COVER_LABELS = { black: 'Black', navy: 'Navy', red: 'Red', green: 'Green', tan: 'Tan' };
const SIZE_LABELS = { small: 'S', medium: 'M', large: 'L' };

function buildDom() {
  const ids = {};
  const mk = (tag, id, cls) => {
    const n = el(tag, { id, cls });
    if (id) ids[id] = n;
    return n;
  };
  const desk = mk('div', 'desk');
  const dim = mk('div', 'dim');
  const book = mk('div', 'book');
  const lift = mk('div', 'lift');
  const canvas = el('canvas');
  lift.append(canvas);
  book.append(lift);
  const stamp = mk('div', 'stamp');

  const flat = mk('div', 'flat');
  const base = mk('div', 'base');
  const boardR = el('div', { cls: 'board r' });
  const blockR = el('div', { cls: 'block r' });
  const slotR = mk('div', 'slotR');
  const ribbonTail = mk('div', 'ribbonTail');
  base.append(boardR, blockR, slotR, ribbonTail);

  const tailShut = mk('div', 'tailShut');
  const tsRibbon = el('div', { cls: 'ts-ribbon' });
  const tsBand = el('div', { cls: 'ts-band' });
  tailShut.append(tsRibbon, tsBand);

  const leaf = mk('div', 'leaf');
  const front = mk('div', 'front');
  const cover = el('div', { cls: 'cover' });
  const stampFlat = mk('div', 'stampFlat');
  cover.append(stampFlat);
  front.append(cover);
  const back = mk('div', 'back');
  const boardL = el('div', { cls: 'board l' });
  const blockL = el('div', { cls: 'block l' });
  const slotL = mk('div', 'slotL');
  back.append(boardL, blockL, slotL);
  leaf.append(front, back);

  const pre = mk('div', 'pre');
  pre.setAttribute('aria-hidden', 'true');

  const turn = mk('div', 'turn');
  const tCur = mk('div', 'tCur');
  const tCurPaper = el('div', { cls: 'paper' });
  tCur.append(tCurPaper);
  const tCast = mk('div', 'tCast');
  const tCastStrip = el('div');
  tCast.append(tCastStrip);
  const tDrop = mk('div', 'tDrop');
  const tFlap = mk('div', 'tFlap');
  const tFlapPaper = el('div', { cls: 'paper' });
  tFlap.append(tFlapPaper);
  tDrop.append(tFlap);
  const tCurl = mk('div', 'tCurl');
  const tCurlStrip = el('div');
  tCurl.append(tCurlStrip);
  turn.append(tCur, tCast, tDrop, tCurl);
  turn.setAttribute('aria-hidden', 'true');

  flat.append(base, tailShut, leaf, pre, turn);
  desk.append(dim, book, stamp, flat);

  return {
    desk, dim, book, lift, canvas, stamp, flat, base, boardR, blockR, slotR, ribbonTail,
    tailShut, tsRibbon, tsBand, leaf, front, cover, stampFlat, back, boardL, blockL, slotL,
    pre, turn, tCur, tCurPaper, tCast, tCastStrip, tDrop, tFlap, tFlapPaper, tCurl, tCurlStrip,
  };
}

/**
 * Mount a notebook into `host`.
 * opts: { id, name, entries, cover, add, breakOnHead, startSpread, onExit, onSpread, sounds: { open, close, turn } }
 * Returns { destroy, open, close }.
 */
export function mountNotebook(host, opts) {
  const els = buildDom();
  const id = opts.id ?? 'notebook';
  const name = (opts.name ?? 'little wins').trim() || 'little wins';
  const sounds = opts.sounds ?? {};

  /* ── Chrome around the book ── */
  const tools = el('div', { cls: 'nb-tools', attrs: { role: 'toolbar', 'aria-label': 'Notebook options' } });
  const swatches = el('div', { cls: 'nb-swatches' });
  for (const key of Object.keys(COVERS)) {
    const b = el('button', { cls: 'nb-swatch', attrs: { type: 'button', 'aria-label': `${COVER_LABELS[key]} cover`, 'data-cover': key } });
    b.style.setProperty('--sw', COVERS[key].base);
    swatches.append(b);
  }
  const sizes = el('div', { cls: 'nb-sizes' });
  for (const key of Object.keys(SIZES)) {
    sizes.append(el('button', { cls: 'nb-size', text: SIZE_LABELS[key], attrs: { type: 'button', 'aria-label': `${key} notebook`, 'data-size': key } }));
  }
  const backBtn = el('button', { cls: 'nb-btn', text: 'back to the shelf', attrs: { type: 'button' } });
  tools.append(swatches, sizes, backBtn);
  const hint = el('p', { cls: 'nb-hint', text: 'click the notebook to open it' });
  const help = el('p', { cls: 'nb-help', text: 'drag a corner · double-click a page · ← → · esc to close' });
  const closeBtn = el('button', { cls: 'nb-btn nb-close', text: 'close', attrs: { type: 'button', 'aria-label': 'Close the notebook' } });
  const live = el('p', { cls: 'nb-sr', attrs: { 'aria-live': 'polite' } });
  els.desk.append(tools, hint, help, closeBtn, live);
  els.desk.style.setProperty('--grain', `url(${grainUrl()})`);

  els.book.setAttribute('role', 'button');
  els.book.tabIndex = 0;
  els.book.setAttribute('aria-label', `Open the notebook “${name}”`);
  els.stamp.textContent = name;
  els.stampFlat.textContent = name;
  els.stamp.setAttribute('aria-hidden', 'true');

  host.append(els.desk);

  /* ── Data, book, pages, turns ── */
  const data = layoutSpreads(opts.entries ?? [], { add: opts.add ?? null, breakOnHead: !!opts.breakOnHead });
  const pages = createPages(els, data);

  const paint = (key) => {
    const c = COVERS[key];
    const s = els.desk.style;
    s.setProperty('--cv-base', c.base);
    s.setProperty('--cv-hi', c.hi);
    s.setProperty('--cv-lo', c.lo);
    s.setProperty('--cv-band', c.band);
    s.setProperty('--cv-ink', c.ink);
    for (const b of swatches.children) b.setAttribute('aria-pressed', String(b.dataset.cover === key));
  };

  const setStateClass = (s) => {
    for (const n of [document.body, els.desk]) {
      n.classList.toggle('is-shut', s === 'shut');
      n.classList.toggle('is-open', s === 'open');
      n.classList.toggle('is-moving', s === 'moving');
    }
  };

  const coverPref = prefs.get(`cover.${id}`, opts.cover ?? 'black');
  const sizePref = prefs.get('size', 'medium');
  const book = createBook(els, {
    cover: COVERS[coverPref] ? coverPref : 'black',
    size: SIZES[sizePref] ? sizePref : 'medium',
    onState: setStateClass,
  });
  paint(book.cover);
  for (const b of sizes.children) b.setAttribute('aria-pressed', String(b.dataset.size === book.size));

  let panAnim = null;
  const setPan = (to) => {
    panAnim?.cancel();
    const from = book.pan;
    panAnim = tween(320, (k) => {
      const e = 1 - Math.pow(1 - k, 3);
      book.pan = lerp(from, to, e);
      book.draw();
    });
    panAnim.done.then(() => {
      book.pan = to;
      book.draw();
    });
  };

  const announce = (i) => {
    live.textContent = `Pages ${2 * i + 1} and ${2 * i + 2} of ${2 * pages.total}`;
  };

  const turner = createTurner({
    els,
    pages,
    book,
    isOpen: () => book.state === 'open',
    onSpread: (i) => {
      announce(i);
      opts.onSpread?.(i);
    },
    onTurn: () => sounds.turn?.(),
    setPan,
  });

  /* ── Name stamp: a 500×90 box at 62px, shrunk to fit ── */
  let stampFont = 62;
  const fitStamp = () => {
    const c = document.createElement('canvas').getContext('2d');
    c.font = `62px Mansalva, cursive`;
    const w = c.measureText(name).width;
    stampFont = w > STAMP.w ? Math.floor((62 * STAMP.w) / w) : 62;
    for (const n of [els.stamp, els.stampFlat]) n.style.fontSize = `${stampFont}px`;
  };

  const placeStampFlat = () => {
    const r = els.cover.getBoundingClientRect();
    const cw = parseFloat(els.cover.style.width) || r.width;
    const ch = parseFloat(els.cover.style.height) || r.height;
    els.stampFlat.style.transform = quad(STAMP.uv.map(([u, v]) => [u * cw, v * ch]));
  };

  const layout = () => {
    book.layout();
    help.textContent = book.geo.narrow
      ? 'swipe or tap an edge · double-tap a page · esc to close'
      : 'drag a corner · double-click a page · ← → · esc to close';
    pages.place(book.geo);
    placeStampFlat();
    book.draw();
  };

  /* ── Open / close / leave ── */
  const open = () => {
    if (book.state !== 'shut') return;
    book.setHover(false);
    book.pan = 0;
    sounds.open?.();
    book.open().then(() => {
      announce(pages.cur);
      els.flat.focus?.({ preventScroll: true });
    });
  };
  const close = () => {
    if (book.state !== 'open') return;
    turner.snap();
    sounds.close?.();
    book.close().then(() => els.book.focus({ preventScroll: true }));
  };
  let leaving = false;
  const exit = () => {
    if (leaving || book.state !== 'shut') return;
    leaving = true;
    els.desk.classList.add('is-leaving');
    setTimeout(() => opts.onExit?.(), 260);
  };

  /* ── Input ── */
  const onBookMove = (e) => {
    if (book.state !== 'shut') return;
    const on = book.onBook(e.clientX, e.clientY);
    els.book.classList.toggle('hit', on);
    book.setHover(on);
  };
  const onBookLeave = () => {
    els.book.classList.remove('hit');
    if (book.state === 'shut') book.setHover(false);
  };
  els.book.addEventListener('pointermove', onBookMove);
  els.book.addEventListener('pointerleave', onBookLeave);
  els.book.addEventListener('click', (e) => {
    e.stopPropagation();
    if (book.onBook(e.clientX, e.clientY)) open();
  });
  els.book.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    }
  });

  // A click on the empty desk closes the book (or leaves, if it is already shut).
  let downOnDesk = false;
  const KEEP = '.page, .board, .block, .cover, #book, .nb-tools, .nb-btn, #turn';
  els.desk.addEventListener('pointerdown', (e) => {
    downOnDesk = !e.target.closest(KEEP);
  });
  els.desk.addEventListener('click', (e) => {
    if (e.detail <= 1 && !e.target.closest('a, button, .nb-tools') && turner.edgeTap(e.clientX)) return;
    if (!downOnDesk || e.target.closest(KEEP)) return;
    if (book.state === 'open') close();
    else if (book.state === 'shut') exit();
  });

  swatches.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cover]');
    if (!b) return;
    book.setCover(b.dataset.cover);
    paint(b.dataset.cover);
    prefs.set(`cover.${id}`, b.dataset.cover);
  });
  sizes.addEventListener('click', (e) => {
    const b = e.target.closest('[data-size]');
    if (!b) return;
    book.setSize(b.dataset.size);
    prefs.set('size', b.dataset.size);
    for (const n of sizes.children) n.setAttribute('aria-pressed', String(n === b));
    layout();
  });
  backBtn.addEventListener('click', exit);
  closeBtn.addEventListener('click', close);

  const onKey = (e) => {
    if (e.defaultPrevented) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (book.state === 'open') close();
      else if (book.state === 'shut') exit();
      return;
    }
    if (book.state !== 'open') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      turner.next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      turner.prev();
    } else if (e.key === 'Home') {
      e.preventDefault();
      turner.jump(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      turner.jump(pages.ribbon);
    }
  };
  window.addEventListener('keydown', onKey);

  let resizeRaf = 0;
  const onResize = () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(layout);
  };
  window.addEventListener('resize', onResize);

  /* ── Start ── */
  pages.show(Math.min(opts.startSpread ?? 0, pages.total - 1));
  setStateClass('shut');
  fitStamp();
  layout();
  // Ready for Enter without drawing a focus ring for pointer users.
  els.book.focus({ preventScroll: true, focusVisible: false });
  // Re-measure once the handwriting font has arrived.
  document.fonts?.load('62px Mansalva').then(() => {
    fitStamp();
    book.draw();
    pages.refit();
  });

  // Handle for tests and devtools: host.__notebook.book.t = 0.5; host.__notebook.book.draw().
  host.__notebook = { book, pages, turner };

  return {
    open,
    close,
    destroy() {
      delete host.__notebook;
      turner.destroy();
      book.destroy();
      panAnim?.cancel();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      for (const c of ['is-shut', 'is-open', 'is-moving']) document.body.classList.remove(c);
      els.desk.remove();
    },
  };
}
