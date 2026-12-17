import type { BookId } from '../content';

/**
 * Deterministic shelf layout. Units are scene metres.
 * The bookcase stands on the floor at x ∈ [-3.2, 3.2], with its front at z = +0.45.
 * Spines face the camera (+z). Each book's cover is on its ±x faces.
 */
export const SHELF = {
  xMin: -3.2,
  xMax: 3.2,
  zBack: -0.45,
  zFront: 0.45,
  /** Centre y of each horizontal board: plinth, middle shelf, top. Two rows only. */
  boardY: [0.035, 2.3, 4.23],
  boardT: 0.07,
};

/** Two bays, split by one vertical divider. The left bay holds the functional books. */
export const BAYS: ReadonlyArray<readonly [number, number]> = [
  [-3.16, 0.95],
  [1.05, 3.16],
];

/** Y at which books stand on each row, and the tallest book that row allows. */
export const LEVEL_BASE = [0.07, 2.37] as const;
/** Books fill their row: the lower row runs to the middle board, the upper row to the top board. */
export const LEVEL_MAX_H = [2.15, 1.78] as const;

export const BOOK_DEPTH = 0.84;
export const FEATURE_THICKNESS = 0.15;
export const FEATURE_HEIGHT = 1.16;

export interface PlacedBook {
  /** Unique per spine. Project 1–5 share one book id but have their own keys. */
  key: string;
  id?: BookId;
  x: number;
  y: number;
  z: number;
  t: number;
  h: number;
  d: number;
  color: string;
  accent: string;
  title: string;
  /** Number shown at the top of the spine, e.g. 01. Empty on vintage dummies. */
  num?: string;
  /** Smaller line after the title on the spine. */
  sub?: string;
}

/** Functional spines on the top row, left to right, with their reference colours. */
export const SHELF_SPINES: ReadonlyArray<{ key: string; id: BookId; title: string; color: string; accent: string }> = [
  { key: 'about', id: 'about', title: 'About', color: '#2f3f5c', accent: '#e8c98a' },
  { key: 'projects-1', id: 'projects', title: 'Project 1', color: '#e9dfc9', accent: '#8a6a3a' },
  { key: 'projects-2', id: 'projects', title: 'Project 2', color: '#2f5a44', accent: '#e4cf9b' },
  { key: 'projects-3', id: 'projects', title: 'Project 3', color: '#c48a50', accent: '#3d2412' },
  { key: 'projects-4', id: 'projects', title: 'Project 4', color: '#b4533b', accent: '#f1dcb0' },
  { key: 'projects-5', id: 'projects', title: 'Project 5', color: '#d4a03a', accent: '#3b2410' },
  { key: 'internship', id: 'internship', title: 'Internship', color: '#6b2435', accent: '#e8c98a' },
];

/** Keys in shelf order, used for keyboard navigation. */
export const SHELF_KEYS = SHELF_SPINES.map((s) => s.key);

/** The book id a shelf key opens. */
export function idOfKey(key: string): BookId {
  return SHELF_SPINES.find((s) => s.key === key)?.id ?? (key as BookId);
}

/** Vintage dummy books: unlabelled, muted leather and cloth. No handlers, so they never open. */
const DUMMY_COLORS = ['#A9C2D6', '#B5BF97', '#EBD9A0', '#F0C7C0', '#E0A07E', '#F5EDDD', '#D89E9C', '#B9D0C0'];
/** Vintage titles for the dummy spines, so the lower bay reads as a real library. */
const DUMMY_TITLES = ['Almanac', 'Ledger', 'Folio', 'Atlas', 'Lexicon', 'Chronicle', 'Compendium', 'Ephemera', 'Codex', 'Herbal'];

/** Small seeded RNG so the shelf looks identical on every visit. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Stable string hash, so each dummy spine gets a varied title without touching the layout RNG. */
function titleHash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/**
 * Fill x ∈ [x0, x1] on one row with unlabelled vintage dummy books.
 * Heights run from 90% to 100% of the row, so the books fill the shelf.
 */
function dummyRange(level: number, tag: string, x0: number, x1: number, rand: () => number): PlacedBook[] {
  const out: PlacedBook[] = [];
  const base = LEVEL_BASE[level];
  const maxH = LEVEL_MAX_H[level];
  let x = x0;
  let n = 0;
  while (x < x1 - 0.05) {
    const t = 0.065 + rand() * 0.09;
    if (x + t > x1) break;
    const h = maxH * (0.9 + rand() * 0.1);
    const key = `dummy-${level}-${tag}-${n++}`;
    out.push({
      key,
      x: x + t / 2,
      y: base + h / 2,
      z: (rand() - 0.5) * 0.02,
      t,
      h,
      d: BOOK_DEPTH - 0.04,
      color: DUMMY_COLORS[Math.floor(rand() * DUMMY_COLORS.length)],
      accent: '#c9b48a',
      title: DUMMY_TITLES[titleHash(key) % DUMMY_TITLES.length],
    });
    x += t + 0.006;
  }
  return out;
}

/** The seven functional spines, centred in the left bay of the top row. */
function functionalRow(): PlacedBook[] {
  const base = LEVEL_BASE[1];
  const [lo, hi] = BAYS[0];
  const w = SHELF_SPINES.length * (FEATURE_THICKNESS + 0.01);
  const startX = (lo + hi) / 2 - w / 2;
  return SHELF_SPINES.map((s, i) => {
    return {
      key: s.key,
      id: s.id,
      x: startX + i * (FEATURE_THICKNESS + 0.01) + FEATURE_THICKNESS / 2,
      y: base + FEATURE_HEIGHT / 2,
      z: -0.01,
      t: FEATURE_THICKNESS,
      h: FEATURE_HEIGHT,
      d: BOOK_DEPTH,
      color: s.color,
      accent: s.accent,
      title: s.title,
    };
  });
}

/**
 * Both rows are filled edge to edge with vintage dummies, except the bottom-right box.
 * The seven functional books sit in the middle of the top row, with dummies either side.
 */
export function buildLayout(): PlacedBook[] {
  const rand = rng(1861);
  const [lo, hi] = BAYS[0];
  const w = SHELF_SPINES.length * (FEATURE_THICKNESS + 0.01);
  const startX = (lo + hi) / 2 - w / 2;
  const endX = startX + w;
  return [
    // Lower row: dummies across both bays, stopping short of the box on the right
    ...dummyRange(0, 'a', BAYS[0][0] + 0.03, BAYS[0][1] - 0.02, rand),
    ...dummyRange(0, 'b', BAYS[1][0] + 0.03, 2.2, rand),
    // Upper row: dummies fill the gaps either side of the seven feature books
    ...dummyRange(1, 'L', BAYS[0][0] + 0.03, startX - 0.03, rand),
    ...dummyRange(1, 'R', endX + 0.03, BAYS[0][1] - 0.02, rand),
    ...dummyRange(1, 'M', BAYS[1][0] + 0.03, 2.05, rand),
    ...functionalRow(),
  ];
}

/** Where each feature book stands (used to aim the camera when it is picked). */
export function featurePositions(placed: PlacedBook[]): Partial<Record<BookId, [number, number, number]>> {
  const map: Partial<Record<BookId, [number, number, number]>> = {};
  for (const b of placed) if (b.id) map[b.id] = [b.x, b.y, b.z];
  return map;
}
