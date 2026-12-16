import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Volume2, VolumeX, List, X } from 'lucide-react';
import { books, profile, contact, type BookId } from '../content';
import { useLibrary } from '../store';
import { playTick } from '../sound';

/* ───────────────────────────── Intro ───────────────────────────── */

/** Short cinematic opening. Any key or click skips it. */
export function Intro({ reduced, onDone }: { reduced: boolean; onDone: () => void }) {
  const [phase, setPhase] = useState<'draw' | 'name' | 'out'>('draw');

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase('name'), reduced ? 0 : 450),
      setTimeout(() => setPhase('out'), reduced ? 300 : 2600),
      setTimeout(onDone, reduced ? 600 : 3300),
    ];
    const skip = () => onDone();
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
  }, [reduced, onDone]);

  const letters = profile.nameUpper.split('');
  return (
    <motion.div className="intro" exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: 'easeInOut' }} aria-label="Introduction">
      <motion.span
        className="intro__rule"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: phase === 'draw' ? 0.2 : 1 }}
        transition={{ duration: reduced ? 0 : 1.1, ease: [0.6, 0, 0.2, 1] }}
      />
      <h1 className="intro__name" aria-label={profile.name}>
        {letters.map((l, i) => (
          <motion.span
            key={`${l}-${i}`}
            initial={{ opacity: 0, y: 6, filter: 'blur(6px)' }}
            animate={{ opacity: phase === 'draw' ? 0 : 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.02 * i, ease: 'easeOut' }}
          >
            {l === ' ' ? ' ' : l}
          </motion.span>
        ))}
      </h1>
      <motion.p
        className="intro__tagline"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === 'draw' ? 0 : 1 }}
        transition={{ duration: reduced ? 0 : 1, delay: reduced ? 0 : 0.9 }}
      >
        {profile.tagline}
      </motion.p>
      <motion.span
        className="intro__rule intro__rule--thin"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: phase === 'draw' ? 0 : 1 }}
        transition={{ duration: reduced ? 0 : 1.2, delay: reduced ? 0 : 1.2, ease: 'easeOut' }}
      />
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
          <p className="masthead__name">{profile.nameUpper}</p>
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
          <span className="footer-hint__brand">Preethika Miryala</span>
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
export function Cursor() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const el = document.createElement('div');
    el.className = 'cursor';
    el.innerHTML = '<span class="cursor__dot"></span><span class="cursor__ring"></span><span class="cursor__label"></span>';
    el.style.opacity = '0';
    document.body.appendChild(el);
    document.body.classList.add('has-cursor');

    let x = -100;
    let y = -100;
    let raf = 0;
    const move = (e: PointerEvent) => {
      el.style.opacity = '1';
      x = e.clientX;
      y = e.clientY;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          raf = 0;
        });
      }
    };
    const sync = () => {
      const s = useLibrary.getState();
      const label = el.querySelector('.cursor__label') as HTMLElement;
      el.classList.toggle('cursor--hover', !!s.hovered && s.mode === 'library' && !s.dragging);
      el.classList.toggle('cursor--drag', !!s.dragging);
      label.textContent = s.dragging ? 'Move' : s.hovered && s.mode === 'library' ? 'Open' : '';
    };
    const unsub = useLibrary.subscribe(sync);
    window.addEventListener('pointermove', move, { passive: true });

    return () => {
      window.removeEventListener('pointermove', move);
      unsub();
      cancelAnimationFrame(raf);
      el.remove();
      document.body.classList.remove('has-cursor');
    };
  }, []);
  return null;
}
