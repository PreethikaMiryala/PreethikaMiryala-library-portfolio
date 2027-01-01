import { books, projects, type BookId } from '../content';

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
export const LEVEL_MAX_H = [1.95, 1.7] as const;

export const BOOK_DEPTH = 0.84;
/** Depth of the unlabelled books, and where their spines stand (the feature books' spine line). */
const DUMMY_DEPTH = 0.3;
const SPINE_FRONT = -0.01 + BOOK_DEPTH / 2;
export const FEATURE_THICKNESS = 0.15;
export const FEATURE_HEIGHT = 1.16;

export interface PlacedBook {
  /** Unique per spine. The project books share one book id but have their own keys. */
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
  /** Line on the hover card and the cover; defaults to the book's blurb. */
  blurb?: string;
}

export interface ShelfSpine {
  key: string;
  id: BookId;
  title: string;
  color: string;
  accent: string;
  blurb: string;
}

const blurbOf = (id: BookId) => books.find((b) => b.id === id)?.blurb ?? '';

/** Shelf key of a project's own book. */
export const projectKey = (projectId: string) => `project-${projectId}`;

/**
 * Functional spines on the top row, left to right: About, one book per project
 * (named after its GitHub repository), then Internship.
 */
export const SHELF_SPINES: ReadonlyArray<ShelfSpine> = [
  { key: 'about', id: 'about', title: 'About', color: '#2f3f5c', accent: '#e8c98a', blurb: blurbOf('about') },
  ...projects.map((p) => ({ key: projectKey(p.id), id: 'projects' as const, title: p.title, color: p.color, accent: p.accent, blurb: p.subtitle })),
  { key: 'internship', id: 'internship', title: 'Internship', color: '#6b2435', accent: '#e8c98a', blurb: blurbOf('internship') },
];

/** Keys in shelf order, used for keyboard navigation. */
export const SHELF_KEYS = SHELF_SPINES.map((s) => s.key);

/** The book id a shelf key opens. */
export function idOfKey(key: string): BookId {
  return SHELF_SPINES.find((s) => s.key === key)?.id ?? (key as BookId);
}

/** Vintage dummy books: unlabelled, muted leather and cloth. No handlers, so they never open. */
const DUMMY_COLORS = ['#7a2a22', '#2b3d5e', '#2e4a35', '#5a3a24', '#6e4a2a', '#8a5a2e', '#3a2a20', '#5e2a2e'];

/** Small seeded RNG so the shelf looks identical on every visit. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Fill part of a bay of one row with unlabelled dummy books, left to right, from `fromX` to `toX`.
 * Fewer, thicker books than a packed shelf, all standing flush on one spine line and of similar
 * height, with a small gap between each, so every spine reads on its own and no book's top
 * shows over its neighbours.
 */
function dummyBay(level: number, bay: number, rand: () => number, fromX?: number, toX?: number): PlacedBook[] {
  const [minX, maxX] = BAYS[bay];
  const start = fromX ?? minX + 0.03;
  const limit = toX ?? maxX - 0.02;
  const out: PlacedBook[] = [];
  const base = LEVEL_BASE[level];
  const maxH = LEVEL_MAX_H[level];
  let x = start;
  let n = 0;
  while (x < limit - 0.08) {
    const t = 0.1 + rand() * 0.06;
    if (x + t > limit) break;
    // Old bindings stand well below the shelf above, as on a real library shelf.
    const h = maxH * (0.66 + rand() * 0.08);
    // A real book's depth, not the shelf's, standing at the feature books' spine line.
    const d = DUMMY_DEPTH * (0.9 + rand() * 0.2);
    out.push({
      key: `dummy-${level}-${bay}-${n++}`,
      x: x + t / 2,
      y: base + h / 2,
      z: SPINE_FRONT - d / 2,
      t,
      h,
      d,
      color: DUMMY_COLORS[Math.floor(rand() * DUMMY_COLORS.length)],
      accent: '#c9b48a',
      title: '',
    });
    x += t + 0.012;
  }
  return out;
}

/** The functional spines, centred in the left bay of the top row. */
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
      // Only the project books carry their own line; the others keep their book's blurb.
      blurb: s.id === 'projects' ? s.blurb : undefined,
    };
  });
}

/**
 * Bottom row is all vintage dummies, with the box at the far right.
 * Top row has the functional books on the left and the picture on the right.
 */
export function buildLayout(): PlacedBook[] {
  const rand = rng(1861);
  return [
    // Bottom row: two groups with room at the ends, clear of the plant's vines and the globe.
    ...dummyBay(0, 0, rand, -2.55, 0.55),
    ...dummyBay(0, 1, rand, 1.3, 2.2),
    ...functionalRow(),
  ];
}

/** Where each feature book stands (used to aim the camera when it is picked). */
export function featurePositions(placed: PlacedBook[]): Partial<Record<BookId, [number, number, number]>> {
  const map: Partial<Record<BookId, [number, number, number]>> = {};
  for (const b of placed) if (b.id) map[b.id] = [b.x, b.y, b.z];
  return map;
}
