import { books, type BookId } from '../content';
import { SPINE_DARK, SPINE_PALE } from '../textures';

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
  /** Centre y of each horizontal board (bottom plinth + three shelves + top). */
  boardY: [0.035, 1.45, 2.85, 4.23],
  boardT: 0.07,
};

/** Three bays separated by two vertical dividers. */
export const BAYS: ReadonlyArray<readonly [number, number]> = [
  [-3.16, -1.09],
  [-1.01, 1.01],
  [1.09, 3.16],
];

/** Y at which books stand on each level, and the tallest book that level allows. */
export const LEVEL_BASE = [0.07, 1.485, 2.885] as const;
export const LEVEL_MAX_H = [1.3, 1.3, 1.28] as const;

export const BOOK_DEPTH = 0.84;
export const FEATURE_THICKNESS = 0.15;
export const FEATURE_HEIGHT = 1.16;

export interface PlacedBook {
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
  /** Number shown at the top of the spine, e.g. 01. */
  num?: string;
  /** Smaller line after the title on the spine. */
  sub?: string;
}

/** Small seeded RNG so the shelf looks identical on every visit. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const DECO_COLORS = [...SPINE_PALE, ...SPINE_DARK];
const DECO_TITLES = ['Field Notes', 'Atlas', 'Letters', 'Almanac', 'Ledger', 'Sonnets', 'Herbarium', 'Chronicle', 'Folio', 'Maps', 'Essays', 'Odes', 'Cartography', 'Botany'];

/** The nine sections, in shelf order. They stand in one row under the lamp. */
const FEATURE_ORDER: BookId[] = ['about', 'internship', 'projects', 'skills', 'ai', 'certifications', 'education', 'achievements', 'contact'];

/**
 * Fill one bay of one level, left to right, from `queue` first (feature books),
 * then decorative books. `limitX` stops the fill early where an object sits.
 */
function fillBay(level: number, bay: number, rand: () => number, queue: BookId[], limitX?: number): PlacedBook[] {
  const [minX, maxX] = BAYS[bay];
  const limit = limitX ?? maxX - 0.02;
  const out: PlacedBook[] = [];
  let x = minX + 0.03;
  const base = LEVEL_BASE[level];
  const maxH = LEVEL_MAX_H[level];
  let n = 0;

  while (x < limit - 0.06) {
    const featureId = queue.shift();
    if (featureId) {
      const meta = books.find((b) => b.id === featureId)!;
      out.push({
        key: `${featureId}`,
        id: featureId,
        x: x + FEATURE_THICKNESS / 2,
        y: base + FEATURE_HEIGHT / 2,
        z: -0.01,
        t: FEATURE_THICKNESS,
        h: FEATURE_HEIGHT,
        d: BOOK_DEPTH,
        color: meta.color,
        accent: meta.accent,
        title: meta.title,
      });
      x += FEATURE_THICKNESS + 0.008;
      continue;
    }
    const t = 0.06 + rand() * 0.12;
    if (x + t > limit) break;
    const h = Math.min(maxH, maxH * (0.7 + rand() * 0.3));
    const color = DECO_COLORS[Math.floor(rand() * DECO_COLORS.length)];
    out.push({
      key: `deco-${level}-${bay}-${n++}`,
      x: x + t / 2,
      y: base + h / 2,
      z: (rand() - 0.5) * 0.02,
      t,
      h,
      d: BOOK_DEPTH - 0.04,
      color,
      accent: rand() > 0.5 ? '#e7cf9a' : '#c9b48a',
      title: rand() > 0.4 ? DECO_TITLES[Math.floor(rand() * DECO_TITLES.length)] : '',
      num: String(1 + Math.floor(rand() * 12)).padStart(2, '0'),
    });
    x += t + 0.006;
  }
  return out;
}

/** Lay the nine feature books in one row, starting at `startX`. */
function featureRow(startX: number): PlacedBook[] {
  const base = LEVEL_BASE[1];
  return FEATURE_ORDER.map((featureId, i) => {
    const meta = books.find((b) => b.id === featureId)!;
    const x = startX + i * (FEATURE_THICKNESS + 0.01);
    return {
      key: `${featureId}`,
      id: featureId,
      x: x + FEATURE_THICKNESS / 2,
      y: base + FEATURE_HEIGHT / 2,
      z: -0.01,
      t: FEATURE_THICKNESS,
      h: FEATURE_HEIGHT,
      d: BOOK_DEPTH,
      color: SPINE_PALE[i % SPINE_PALE.length],
      accent: meta.accent,
      title: meta.title,
      num: String(i + 1).padStart(2, '0'),
      sub: meta.blurb.split(' ').slice(0, 2).join(' '),
    };
  });
}

/**
 * Each bay is filled exactly once. The feature row is centred under the lamp
 * (x = 0) on the middle shelf. Limits leave room for the box, the framed print
 * and the flat book stack.
 */
export function buildLayout(): PlacedBook[] {
  const rand = rng(1861);
  const rowW = FEATURE_ORDER.length * (FEATURE_THICKNESS + 0.01);
  const rowStart = -rowW / 2;
  return [
    // Bottom shelf
    ...fillBay(0, 0, rand, []),
    ...fillBay(0, 1, rand, []),
    ...fillBay(0, 2, rand, [], 2.2),
    // Middle shelf: decorative books, then the feature row, then decorative books
    ...fillBay(1, 0, rand, []),
    ...fillBay(1, 1, rand, [], rowStart - 0.02),
    ...featureRow(rowStart),
    ...fillBay(1, 2, rand, [], 1.1), // room for the flat book stack and framed print
    // Top shelf
    ...fillBay(2, 0, rand, []),
    ...fillBay(2, 1, rand, []), // the reed vase now stands on top of the cabinet
    ...fillBay(2, 2, rand, [], 1.3), // room for the plant
  ];
}

/** Where each feature book stands (used to aim the camera when it is picked). */
export function featurePositions(placed: PlacedBook[]): Partial<Record<BookId, [number, number, number]>> {
  const map: Partial<Record<BookId, [number, number, number]>> = {};
  for (const b of placed) if (b.id) map[b.id] = [b.x, b.y, b.z];
  return map;
}
