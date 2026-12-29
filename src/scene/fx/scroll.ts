import { useLibrary } from '../../store';

/**
 * Scroll-driven camera: the wheel (or PageUp/PageDown, or a vertical touch
 * drag on empty space) moves a target between 0 (the whole shelf) and 1
 * (a close, low view along the shelf toward the desk). The camera follows a
 * damped value, so motion keeps gliding after the wheel stops.
 */
export const scroll = { target: 0, value: 0, velocity: 0 };

const STEP = 0.0011; // progress per wheel pixel

function canScroll() {
  const s = useLibrary.getState();
  return s.mode === 'library' && s.introDone && s.focus === null && !s.dragging;
}

export function installScroll() {
  const onWheel = (e: WheelEvent) => {
    if (!canScroll()) return;
    if ((e.target as HTMLElement)?.closest?.('.index, button, input, textarea')) return;
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    scroll.target = Math.min(1, Math.max(0, scroll.target + d * STEP));
  };
  const onKey = (e: KeyboardEvent) => {
    if (!canScroll()) return;
    if (e.key === 'PageDown') scroll.target = Math.min(1, scroll.target + 0.25);
    else if (e.key === 'PageUp') scroll.target = Math.max(0, scroll.target - 0.25);
  };
  let touchY: number | null = null;
  const onTouchStart = (e: TouchEvent) => {
    touchY = e.target instanceof HTMLCanvasElement && e.touches.length === 1 ? e.touches[0].clientY : null;
  };
  const onTouchMove = (e: TouchEvent) => {
    if (touchY === null || !canScroll()) return;
    const y = e.touches[0].clientY;
    scroll.target = Math.min(1, Math.max(0, scroll.target + (touchY - y) * STEP * 2));
    touchY = y;
  };
  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('keydown', onKey);
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  return () => {
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
  };
}

/** Advance the damped value; returns eased progress 0..1. */
export function stepScroll(dt: number, reduced: boolean) {
  if (reduced) {
    scroll.value = scroll.target;
  } else {
    // Critically damped spring: smooth start, no overshoot.
    const k = 38;
    const c = 2 * Math.sqrt(k);
    const a = k * (scroll.target - scroll.value) - c * scroll.velocity;
    scroll.velocity += a * dt;
    scroll.value += scroll.velocity * dt;
  }
  const t = Math.min(1, Math.max(0, scroll.value));
  return t * t * (3 - 2 * t);
}
