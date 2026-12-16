/**
 * Geometry and camera for the open 3D book. Units are scene metres.
 * PW and PH are one page's width and height; the spread is twice PW wide.
 */
export const BOOK = {
  PW: 0.84,
  PH: 1.16,
  /** Where the spine of the open book sits in the scene. */
  CENTER: [0, 2.3, 0.6] as const,
  FOV: 40,
};

const TAN_HALF_FOV = Math.tan((BOOK.FOV / 2) * (Math.PI / 180));

/** Camera distance that frames the open spread, for a viewport of the given aspect ratio. */
export function readingDistance(aspect: number): number {
  const byHeight = (BOOK.PH * 1.3) / (2 * TAN_HALF_FOV);
  const byWidth = (BOOK.PW * 2 * 1.12 + 0.1) / (2 * TAN_HALF_FOV * aspect);
  return Math.max(byHeight, byWidth, 1.6);
}

/** Screen pixels per scene unit at the book, for a viewport of the given height. */
export function pixelsPerUnit(viewportHeight: number, distance: number): number {
  return viewportHeight / (2 * distance * TAN_HALF_FOV);
}
