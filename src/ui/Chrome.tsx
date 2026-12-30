import { useEffect, useState } from 'react';
import type React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Volume2, VolumeX, List, X } from 'lucide-react';
import { books, profile, contact, type BookId } from '../content';
import { useLibrary } from '../store';
import { playTick } from '../sound';
import { SHELF_SPINES } from '../scene/layout';

const SHELF_TITLES: Array<[string, string]> = SHELF_SPINES.map((b) => [b.key, b.title]);

/* ───────────────────────────── Intro ───────────────────────────── */

/** Short cinematic opening. Any key or click skips it. */
export function Intro({ reduced, onDone, waitForScene = true }: { reduced: boolean; onDone: () => void; waitForScene?: boolean }) {
  const sceneReady = useLibrary((s) => s.sceneReady) || !waitForScene;
  const [minTime, setMinTime] = useState(false);
  const [leaving, setLeaving] = useState(false);

  // The reveal plays in CSS (opacity, transform), so it stays smooth while the 3D room
  // compiles on the main thread. The intro then waits for the room's first frames.
  useEffect(() => {
    // Long enough for the name to finish appearing; the room usually is ready by then.
    const t = setTimeout(() => setMinTime(true), reduced ? 200 : 1700);
    const cap = setTimeout(() => setLeaving(true), 7000); // never wait forever
    const skip = () => setLeaving(true);
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    return () => {
      clearTimeout(t);
      clearTimeout(cap);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
  }, [reduced]);

  useEffect(() => {
    if (minTime && sceneReady) setLeaving(true);
  }, [minTime, sceneReady]);

  // Two-stage exit: the name lifts away first, then the backdrop dissolves into the room.
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(onDone, reduced ? 0 : 320);
    return () => clearTimeout(t);
  }, [leaving, reduced, onDone]);

  const letters = profile.nameUpper.split('');
  return (
    <motion.div
      className={`intro${leaving ? ' is-leaving' : ''}`}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0.2 : 0.8, ease: [0.4, 0, 0.2, 1] }}
      aria-label="Introduction"
    >
      <div className="intro__content">
        <span className="intro__rule" />
        <h1 className="intro__name" aria-label={profile.name}>
          {letters.map((l, i) => (
            <span key={`${l}-${i}`} style={{ '--i': i } as React.CSSProperties} aria-hidden="true">
              {l === ' ' ? '\u00a0' : l}
            </span>
          ))}
        </h1>
        <p className="intro__tagline">{profile.tagline}</p>
        <span className="intro__rule intro__rule--thin" />
      </div>
      <p className="intro__skip">Press any key to skip</p>
    </motion.div>
  );
}

/* ─────────────────────────── Masthead ─────────────────────────── */

/** Quiet title block in the corner: the name is present, but never shouts. */
export function Masthead({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.header
          className="masthead"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        >
          {/* The name is shown once, in the wall title; this heading is for screen readers only. */}
          <h1 className="sr-only">{profile.name}</h1>
          <p className="masthead__tagline">{profile.tagline}</p>
          <p className="masthead__instruction">{profile.instruction}</p>
        </motion.header>
      )}
    </AnimatePresence>
  );
}

/* ─────────────────────────── HUD controls ─────────────────────────── */

export function Hud({ onOpenIndex, visible }: { onOpenIndex: () => void; visible: boolean }) {
  const night = useLibrary((s) => s.night);
  const muted = useLibrary((s) => s.muted);
  const toggleNight = useLibrary((s) => s.toggleNight);
  const toggleMuted = useLibrary((s) => s.toggleMuted);

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          className="hud"
          aria-label="Library controls"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          <button type="button" className="hud__btn" onClick={onOpenIndex} aria-label="Open the index of books">
            <List size={18} strokeWidth={1.4} />
            <span>Index</span>
          </button>
          <button
            type="button"
            className="hud__btn"
            onClick={() => {
              toggleNight();
              playTick();
            }}
            aria-pressed={!night}
            aria-label={night ? 'Switch to daylight' : 'Switch to night'}
          >
            {night ? <Sun size={18} strokeWidth={1.4} /> : <Moon size={18} strokeWidth={1.4} />}
            <span>{night ? 'Day' : 'Night'}</span>
          </button>
          <button
            type="button"
            className="hud__btn"
            onClick={toggleMuted}
            aria-pressed={!muted}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          >
            {muted ? <VolumeX size={18} strokeWidth={1.4} /> : <Volume2 size={18} strokeWidth={1.4} />}
            <span>{muted ? 'Sound off' : 'Sound on'}</span>
          </button>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}

export function Footer({ visible, touch }: { visible: boolean; touch: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.footer
          className="footer-hint"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <span className="footer-hint__text">
            {touch ? 'Tap a book to open it · drag to move it' : 'Hover to browse · click to open · drag to move a book · ← → to move along the shelf'}
          </span>
        </motion.footer>
      )}
    </AnimatePresence>
  );
}

/* ───────────────────────────── Index ───────────────────────────── */

/**
 * Accessible list of the nine books. It is the keyboard and screen-reader route
 * through the library, and the main view when WebGL is unavailable.
 */
/** Books listed in the index: the ones on the shelf. */
const INDEX_IDS: BookId[] = ['about', 'projects', 'internship'];

export function IndexPanel({ onPick, onClose, fallback }: { onPick: (id: BookId) => void; onClose?: () => void; fallback: boolean }) {
  return (
    <motion.div
      className={fallback ? 'index index--fallback' : 'index'}
      initial={{ opacity: 0, x: fallback ? 0 : 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      role="dialog"
      aria-label="Index of books"
    >
      <div className="index__head">
        <div>
          <p className="eyebrow">Index</p>
          <h2>Books on the shelf</h2>
        </div>
        {onClose && (
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close index">
            <X size={18} strokeWidth={1.5} />
          </button>
        )}
      </div>
      <ol className="index__list">
        {books.filter((b) => INDEX_IDS.includes(b.id)).map((b, i) => (
          <li key={b.id}>
            <button type="button" className="index__item" onClick={() => onPick(b.id)} style={{ ['--spine' as string]: b.color }}>
              <span className="index__n">{String(i + 1).padStart(2, '0')}</span>
              <span className="index__text">
                <span className="index__title">{b.title}</span>
                <span className="index__blurb">{b.blurb}</span>
              </span>
              <span className="index__spine" aria-hidden />
            </button>
          </li>
        ))}
      </ol>
      <p className="index__foot">
        {contact.closing}
      </p>
    </motion.div>
  );
}

/* ───────────────────────────── Cursor ───────────────────────────── */

/**
 * Custom cursor for fine pointers. It reads store state and never re-renders
 * React; classes are toggled directly on the element for speed.
 */
/**
 * Lamplight cursor, for fine pointers only. A warm dot sits exactly on the pointer;
 * a thin ring trails it on a spring and opens over anything you can use, naming the
 * book under it. A faint warm glow follows further behind, like light from a candle.
 */
export function Cursor() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = document.createElement('div');
    el.className = 'cursor';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<span class="cursor__glow"></span><span class="cursor__ring"><span class="cursor__label"></span></span><span class="cursor__dot"></span>';
    document.body.appendChild(el);
    document.body.classList.add('has-cursor');
    const dot = el.querySelector('.cursor__dot') as HTMLElement;
    const ring = el.querySelector('.cursor__ring') as HTMLElement;
    const glow = el.querySelector('.cursor__glow') as HTMLElement;
    const label = el.querySelector('.cursor__label') as HTMLElement;

    const p = { x: -200, y: -200 };
    const r = { x: -200, y: -200 };
    const g = { x: -200, y: -200 };
    let seen = false;
    let raf = 0;
    let last = performance.now();

    const titles = new Map(SHELF_TITLES);
    const interactive = 'a, button, [role="button"], input, label, .index__item';

    const state = () => {
      const s = useLibrary.getState();
      const book = s.mode === 'library' && !s.dragging && s.hovered ? titles.get(s.hovered) ?? null : null;
      const native = document.body.style.cursor;
      const hoverDom = !!(document.elementFromPoint(p.x, p.y) as Element | null)?.closest?.(interactive);
      el.classList.toggle('cursor--book', !!book);
      el.classList.toggle('cursor--drag', !!s.dragging);
      el.classList.toggle('cursor--zoom', native === 'zoom-in');
      el.classList.toggle('cursor--link', !book && (hoverDom || native === 'pointer'));
      // The book's own hover card names it, so the cursor offers the action.
      const text = s.dragging ? 'Move' : book ? 'Open' : native === 'zoom-in' ? 'Look' : '';
      if (label.textContent !== text) label.textContent = text;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // Critically damped follow: the ring a touch behind the dot, the glow further back.
      const kr = reduced ? 1 : 1 - Math.exp(-dt * 22);
      const kg = reduced ? 1 : 1 - Math.exp(-dt * 7);
      r.x += (p.x - r.x) * kr;
      r.y += (p.y - r.y) * kr;
      g.x += (p.x - g.x) * kg;
      g.y += (p.y - g.y) * kg;
      dot.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      ring.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
      glow.style.transform = `translate3d(${g.x}px, ${g.y}px, 0)`;
      state();
      raf = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      p.x = e.clientX;
      p.y = e.clientY;
      if (!seen) {
        seen = true;
        r.x = g.x = p.x;
        r.y = g.y = p.y;
        el.classList.add('is-visible');
      }
    };
    const down = () => el.classList.add('is-pressed');
    const up = () => el.classList.remove('is-pressed');
    const leave = () => {
      seen = false;
      el.classList.remove('is-visible');
    };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('pointerup', up, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.documentElement.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
      el.remove();
      document.body.classList.remove('has-cursor');
    };
  }, []);
  return null;
}
