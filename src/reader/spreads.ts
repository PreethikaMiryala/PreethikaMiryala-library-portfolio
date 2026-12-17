import { contentsPage, pagesFor, type PageDef } from './pages';
import type { BookId } from '../content';

/** One side of a spread. `null` is a blank side; the first left side is the title page. */
export type Side = PageDef | null;

export interface Spread {
  left: Side;
  right: Side;
}

/**
 * Lay a book's pages out as spreads. Index 0 is the title page on the inside of
 * the front cover; each content page then takes one side, left then right.
 */
export function spreadsFor(id: BookId): Spread[] {
  const seq: Side[] = [contentsPage(id), ...pagesFor(id)];
  if (seq.length % 2) seq.push(null);
  const out: Spread[] = [];
  for (let i = 0; i < seq.length; i += 2) out.push({ left: seq[i], right: seq[i + 1] });
  return out;
}

/** Which spread shows a given content page (index into pagesFor). */
export function spreadOfPage(pageIndex: number): number {
  return Math.floor((pageIndex + 1) / 2);
}
