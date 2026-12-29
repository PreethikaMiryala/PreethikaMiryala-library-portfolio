/**
 * Pages: lays entries out into spreads, builds a .page element per spread side,
 * and keeps only the open spread and its two neighbours in the DOM.
 *
 * Entry kinds
 *   { kind: 'print', src, alt, tag, note }            a photo print taped to the page
 *   { kind: 'text', text, tag?, body?, list?, links?, code? }  words written on the page
 *   { kind: 'add', label? }                           a dashed "add" frame
 * Any entry may carry `head` (the red heading on the left page, e.g. a month)
 * and `span: 2` to take a whole page instead of one of its two slots.
 */
import { el, clamp } from './util.js';
import { G, MODEL } from './book.js';

const TILTS = [-1.2, 1, 1.4, -0.9];
const TAPES = ['#d9bd85', '#8fbcae'];
export const BLANK_SPREADS = 40;

/** Group entries into pages of two slots, then pages into spreads. */
export function layoutSpreads(entries, { add = null, breakOnHead = false } = {}) {
  const pages = [];
  let page = null;
  let lastHead = null;
  const fresh = () => {
    page = { cells: [], full: null };
    pages.push(page);
    return page;
  };
  for (const e of entries) {
    // Optionally start a fresh page when the heading changes, so it is written above its entries.
    if (breakOnHead && page && (e.head ?? null) !== lastHead) page = null;
    lastHead = e.head ?? null;
    if (e.span === 2) {
      if (!page || page.cells.length || page.full) fresh();
      page.full = e;
      page = null;
      continue;
    }
    if (!page || page.full || page.cells.length >= 2) fresh();
    page.cells.push(e);
  }
  const written = Math.max(1, Math.ceil(pages.length / 2));
  // The next free slot gets the dashed "add" frame.
  if (add) {
    if (page && !page.full && page.cells.length < 2) page.cells.push(add);
    else fresh().cells.push(add);
  }
  const total = written + BLANK_SPREADS;
  const spreads = [];
  for (let i = 0; i < total; i++) spreads.push({ left: pages[2 * i] ?? null, right: pages[2 * i + 1] ?? null });
  return { spreads, written, ribbon: written - 1 };
}

const firstHead = (pg) => (pg ? (pg.full ?? pg.cells[0])?.head ?? null : null);

const SAFE_HREF = /^(https?:|mailto:|tel:)/i;

function renderPrint(e, n) {
  const fig = el('figure', { cls: 'print' });
  fig.style.setProperty('--tilt', `${TILTS[n % TILTS.length]}deg`);
  const tape = el('span', { cls: 'tape', attrs: { 'aria-hidden': 'true' } });
  tape.style.background = TAPES[n % TAPES.length];
  const img = el('img', { attrs: { alt: e.alt ?? '', decoding: 'async', draggable: 'false' } });
  img.src = e.src;
  fig.append(tape, img);
  const cap = el('div', { cls: 'cap' });
  if (e.tag) cap.append(el('span', { cls: 'date', text: e.tag }));
  if (e.note) cap.append(el('span', { cls: 'note', text: e.note }));
  return el('div', { cls: 'entry entry-print' }, fig, cap);
}

function renderText(e) {
  const box = el('div', { cls: 'entry entry-text' });
  if (e.tag) box.append(el('span', { cls: 'date', text: e.tag }));
  if (e.text) box.append(el('p', { cls: 'words', text: e.text }));
  const body = Array.isArray(e.body) ? e.body : e.body ? [e.body] : [];
  for (const b of body) box.append(el('p', { cls: 'body', text: b }));
  if (e.list?.length) {
    const ul = el('ul', { cls: 'list' });
    for (const item of e.list) {
      if (item && typeof item === 'object') {
        const li = el('li', { text: item.label });
        if (item.sub) li.append(el('span', { cls: 'sub', text: ` · ${item.sub}` }));
        ul.append(li);
      } else ul.append(el('li', { text: item }));
    }
    box.append(ul);
  }
  if (e.code) box.append(el('pre', { cls: 'code', text: e.code }));
  if (e.links?.length) {
    const p = el('p', { cls: 'links' });
    for (const l of e.links) {
      if (!l.href || !SAFE_HREF.test(l.href)) {
        p.append(el('span', { cls: 'missing', text: l.label }));
        continue;
      }
      const a = el('a', { text: l.label, attrs: { href: l.href } });
      if (/^https?:/i.test(l.href)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      p.append(a);
    }
    box.append(p);
  }
  return box;
}

function renderAdd(e) {
  const box = el('div', { cls: 'entry entry-add' });
  const frame = el('div', { cls: 'add' }, el('span', { cls: 'plus', text: '+' }), el('span', { text: e.label ?? 'add a win' }));
  box.append(frame);
  if (e.note) box.append(el('p', { cls: 'add-note', text: e.note }));
  return box;
}

function renderEntry(e, n) {
  if (!e) return null;
  if (e.kind === 'print') return renderPrint(e, n);
  if (e.kind === 'add') return renderAdd(e);
  return renderText(e);
}

/**
 * @param els  { flat, base, back, slotL, slotR, pre, tailShut, ribbonTail, front, cover, stampFlat }
 * @param data { spreads, ribbon }
 */
export function createPages(els, data) {
  const cache = new Map();
  // Running count of prints, so tilt and tape alternate through the whole book.
  const printIndex = new Map();
  let n = 0;
  data.spreads.forEach((s) => {
    for (const side of ['left', 'right']) {
      const pg = s[side];
      if (!pg) continue;
      for (const e of pg.full ? [pg.full] : pg.cells) if (e?.kind === 'print') printIndex.set(e, n++);
    }
  });

  const pages = { cur: 0, total: data.spreads.length, ribbon: data.ribbon };

  function build(i, side) {
    const s = data.spreads[i];
    const pg = side === 'L' ? s.left : s.right;
    const node = el('div', { cls: `page ${side === 'L' ? 'left' : 'right'}` });
    node.dataset.spread = String(i);
    node.dataset.side = side;
    const headL = firstHead(s.left) ?? firstHead(s.right);
    const head = side === 'L' ? headL : firstHead(pg) !== headL ? firstHead(pg) : null;
    if (pg && head) node.append(el('h2', { cls: 'month', text: head }));
    const cells = el('div', { cls: 'cells' });
    if (pg?.full) {
      const c = el('div', { cls: 'cell full' });
      const r = renderEntry(pg.full, printIndex.get(pg.full) ?? 0);
      if (r) c.append(r);
      cells.append(c);
    } else {
      for (let j = 0; j < 2; j++) {
        const c = el('div', { cls: 'cell' });
        const e = pg?.cells[j];
        const r = renderEntry(e, printIndex.get(e) ?? 0);
        if (r) c.append(r);
        cells.append(c);
      }
    }
    node.append(cells, el('div', { cls: 'ear', attrs: { 'aria-hidden': 'true' } }));
    if (i === data.ribbon && side === 'R') node.append(el('div', { cls: 'ribbon', attrs: { 'aria-hidden': 'true' } }));
    if (!pg) node.setAttribute('aria-label', 'Blank page');
    return node;
  }

  /** The element for spread i, side 'L' | 'R', built on first use. */
  pages.get = (i, side) => {
    const key = `${i}${side}`;
    let node = cache.get(key);
    if (!node) {
      node = build(i, side);
      cache.set(key, node);
    }
    return node;
  };

  /**
   * Shrink a page's writing until it fits its slots (down to 72%). Sizes are all in --u,
   * so the result holds at any window size; it only needs the page attached to measure.
   */
  pages.fit = (node, force = false) => {
    if (!node.isConnected || (node.dataset.fit && !force)) return;
    const cells = node.querySelector('.cells');
    if (!cells || !node.clientHeight) return;
    const over = () => [...cells.children].some((c) => c.scrollHeight > c.clientHeight + 1);
    let k = 1;
    cells.style.setProperty('--k', '1');
    while (over() && k > 0.72) {
      k = Math.round((k - 0.04) * 100) / 100;
      cells.style.setProperty('--k', String(k));
    }
    node.dataset.fit = '1';
  };

  pages.refit = () => {
    for (const node of cache.values()) pages.fit(node, true);
  };

  /** Slot spread i into the book and park its neighbours in #pre. */
  pages.show = (i) => {
    pages.cur = clamp(i, 0, pages.total - 1);
    const L = pages.get(pages.cur, 'L');
    const R = pages.get(pages.cur, 'R');
    if (L.parentNode !== els.slotL) els.slotL.replaceChildren(L);
    if (R.parentNode !== els.slotR) els.slotR.replaceChildren(R);
    for (const j of [pages.cur - 1, pages.cur + 1]) {
      if (j < 0 || j >= pages.total) continue;
      for (const side of ['L', 'R']) {
        const node = pages.get(j, side);
        if (!node.parentNode || node.parentNode === els.pre) els.pre.append(node);
      }
    }
    pages.tidy();
    for (const node of cache.values()) pages.fit(node);
    els.flat.dataset.ribbon = pages.cur === pages.ribbon ? 'on' : 'off';
    // The page block under each side thins and thickens as you move through the book.
    const k = pages.total > 1 ? pages.cur / (pages.total - 1) : 0;
    els.flat.style.setProperty('--stackL', (0.35 + k * 0.65).toFixed(3));
    els.flat.style.setProperty('--stackR', (1 - k * 0.65).toFixed(3));
  };

  /** Drop every page that is not the open spread or a neighbour, unless it is mid-turn. */
  pages.tidy = (keep = []) => {
    const want = new Set(keep);
    for (const j of [pages.cur - 1, pages.cur, pages.cur + 1]) {
      want.add(`${j}L`);
      want.add(`${j}R`);
    }
    for (const [key, node] of cache) {
      if (want.has(key)) continue;
      if (node.closest('#turn')) continue;
      node.remove();
      cache.delete(key);
    }
  };

  /** Size and place everything on the flat book from the fractions in G. */
  pages.place = (g) => {
    const { W, H } = g;
    const px = (r) => ({ left: `${r.x * W}px`, top: `${r.y * H}px`, width: `${r.w * W}px`, height: `${r.h * H}px` });
    const put = (node, r) => Object.assign(node.style, px(r));
    Object.assign(els.flat.style, { left: `${g.left}px`, top: `${g.top}px`, width: `${W}px`, height: `${H}px` });
    els.desk.style.setProperty('--u', `${g.u}px`);

    const wh = G.whole;
    put(els.boardR, { x: G.spine, y: wh.y, w: wh.x + wh.w - G.spine, h: wh.h });
    put(els.boardL, { x: wh.x, y: wh.y, w: G.spine - wh.x, h: wh.h });
    put(els.blockR, G.right);
    put(els.blockL, G.left);
    put(els.slotR, G.right);
    put(els.slotL, G.left);
    // #pre is page-sized (and hidden) so waiting pages can be measured and their images load.
    Object.assign(els.pre.style, { width: `${G.right.w * W}px`, height: `${G.right.h * H}px` });

    // The shut cover as it lies on the right half before it swings.
    const cover = { x: G.spine, y: G.shut.y, w: G.shut.w, h: G.shut.h };
    put(els.cover, cover);
    const ch = cover.h * H;
    const m = ch / MODEL.h; // px per model unit
    els.cover.style.borderRadius = `${MODEL.r * m}px`;
    els.cover.style.setProperty('--groove', `${0.05 * m}px`);

    // Ribbon end and elastic under the shut cover, matching the drawn shut book.
    const cx = cover.x * W;
    const cy = cover.y * H;
    Object.assign(els.tsBand.style, {
      left: `${cx + (MODEL.bandX - MODEL.bandW / 2 + MODEL.w / 2) * m}px`,
      top: `${cy}px`,
      width: `${MODEL.bandW * m}px`,
      height: `${ch}px`,
    });
    Object.assign(els.tsRibbon.style, {
      left: `${cx + (MODEL.ribbonX - MODEL.ribbonW / 2 + MODEL.w / 2) * m}px`,
      top: `${cy + ch - 0.03 * m}px`,
      width: `${MODEL.ribbonW * m}px`,
      height: `${(MODEL.ribbonL + 0.03) * m}px`,
    });
    // The open ribbon's tail hangs from the bottom of the page block near the spine.
    Object.assign(els.ribbonTail.style, {
      left: `${(G.spine + 0.035) * W}px`,
      top: `${(G.right.y + G.right.h) * H - 2}px`,
      width: `${1.2 * g.u}px`,
      height: `${(wh.y + wh.h - G.right.y - G.right.h) * H + 4.6 * g.u}px`,
    });
  };

  return pages;
}

/** Page rectangle in #flat px: side 'L' or 'R'. */
export function pageRect(g, side) {
  const r = side === 'L' ? G.left : G.right;
  return { x: r.x * g.W, y: r.y * g.H, w: r.w * g.W, h: r.h * g.H };
}
