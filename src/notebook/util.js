/** Small shared helpers for the notebook. No dependencies. */

export const $ = (sel, root = document) => root.querySelector(sel);

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);

export const lerp = (a, b, t) => a + (b - a) * t;

export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export const sineInOut = (t) => (1 - Math.cos(Math.PI * t)) / 2;

/** Create an element with an optional id/class and children. */
export function el(tag, opts = {}, ...kids) {
  const n = document.createElement(tag);
  if (opts.id) n.id = opts.id;
  if (opts.cls) n.className = opts.cls;
  if (opts.text != null) n.textContent = opts.text;
  if (opts.attrs) for (const [k, v] of Object.entries(opts.attrs)) n.setAttribute(k, v);
  for (const k of kids) if (k) n.appendChild(k);
  return n;
}

/**
 * Run fn(k) every animation frame for `ms`, k going 0 → 1. Resolves when done.
 * Returns { done, cancel }; a cancelled tween never resolves `done`.
 */
export function tween(ms, fn) {
  let raf = 0;
  let cancelled = false;
  const done = new Promise((resolve) => {
    const t0 = performance.now();
    const step = (now) => {
      if (cancelled) return;
      const k = ms <= 0 ? 1 : clamp((now - t0) / ms);
      fn(k);
      if (k < 1) raf = requestAnimationFrame(step);
      else resolve();
    };
    raf = requestAnimationFrame(step);
  });
  return {
    done,
    cancel() {
      cancelled = true;
      cancelAnimationFrame(raf);
    },
  };
}

/** localStorage with the "lwa." prefix. Never throws (private mode, quota). */
export const prefs = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem('lwa.' + key);
      return v == null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem('lwa.' + key, JSON.stringify(value));
    } catch {
      /* storage unavailable: the choice lasts for this visit only */
    }
  },
};

export const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
