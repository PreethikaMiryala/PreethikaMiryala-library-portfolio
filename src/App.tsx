import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useLibrary } from './store';
import { playThud, setSoundMuted } from './sound';
import { Reader } from './reader/Reader';
import { SHELF_KEYS, SHELF_SPINES, idOfKey } from './scene/layout';
import { BOOK, pixelsPerUnit, readingDistance } from './scene/bookPose';
import { BookOverlay } from './reader/BookOverlay';
import GlowCursor from './ui/GlowCursor';
import { Cursor, Footer, Hud, Intro, IndexPanel, Masthead } from './ui/Chrome';

// The 3D scene (Three.js, R3F, post-processing) is split out and loaded on demand.
const LibraryScene = lazy(() => import('./scene/Scene'));

const ORDER: string[] = SHELF_KEYS;

function detectWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** The screen rectangle the open book fills, matching the 3D model and BookOverlay. */
function holeRect() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const ppu = pixelsPerUnit(vh, readingDistance(vw / vh));
  // Includes the boards around the pages, so the whole 3D book stays undimmed.
  // The open front cover sits nearer the camera, so it draws about 10% larger.
  const w = (2 * BOOK.PW + 0.06) * ppu * 1.1;
  const h = (BOOK.PH + 0.05) * ppu * 1.1;
  return { left: (vw - w) / 2, top: (vh - h) / 2, width: w, height: h };
}

export default function App() {
  const active = useLibrary((s) => s.active);
  const mode = useLibrary((s) => s.mode);
  const bookPhase = useLibrary((s) => s.bookPhase);
  const hovered = useLibrary((s) => s.hovered);
  const muted = useLibrary((s) => s.muted);
  const reduced = useLibrary((s) => s.reducedMotion);
  const introDone = useLibrary((s) => s.introDone);
  const immersive = useLibrary((s) => s.immersive);
  const setIntroDone = useLibrary((s) => s.setIntroDone);

  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [touch, setTouch] = useState(false);

  // Lower-cost rendering for small or weak devices.
  const lite = typeof window !== 'undefined' && (window.innerWidth < 900 || (navigator.hardwareConcurrency ?? 8) <= 4);

  /* Environment checks */
  useEffect(() => {
    const ok = detectWebGL();
    setWebgl(ok);
    useLibrary.getState().setImmersive(ok);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyMotion = () => useLibrary.getState().setReducedMotion(mq.matches);
    applyMotion();
    mq.addEventListener('change', applyMotion);

    setTouch(window.matchMedia('(pointer: coarse)').matches);

    // Wait briefly for the display fonts so canvas-drawn spine titles use them.
    const fontWait = Promise.race([
      document.fonts?.load('600 40px "Cormorant Garamond"') ?? Promise.resolve(),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
    fontWait.finally(() => setFontsReady(true));

    return () => mq.removeEventListener('change', applyMotion);
  }, []);

  useEffect(() => setSoundMuted(muted), [muted]);

  // Immersive mode with WebGL: the 3D book drives the open sequence and sets 'reading' itself.
  const threeD = webgl === true && fontsReady && immersive;

  /* Opening: book is picked, camera moves in, then the reader appears. */
  useEffect(() => {
    if (mode !== 'focus' || !active || threeD) return;
    const t = setTimeout(() => useLibrary.getState().setMode('reading'), immersive ? 1250 : 60);
    return () => clearTimeout(t);
  }, [mode, active, immersive, threeD]);

  const openBook = useCallback((key: string) => {
    setIndexOpen(false);
    useLibrary.getState().open(idOfKey(key), key);
    playThud();
  }, []);

  /* Opening the index clears any keyboard or hover focus on the shelf. */
  const toggleIndex = useCallback((open: boolean) => {
    if (open) useLibrary.getState().setHovered(null);
    setIndexOpen(open);
  }, []);

  const closeBook = useCallback(() => {
    // The 3D book animates back to the shelf; the fallback reader closes at once.
    if (threeD) useLibrary.getState().requestClose();
    else useLibrary.getState().close();
    playThud();
  }, [threeD]);

  /* Keyboard: arrows move along the shelf, Enter opens the chosen book. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useLibrary.getState();
      if (s.mode !== 'library' || indexOpen) return;
      const target = e.target as HTMLElement;
      if (target && /INPUT|TEXTAREA|SELECT/.test(target.tagName)) return;
      const cur = s.hovered ? ORDER.indexOf(s.hovered) : -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const step = e.key === 'ArrowRight' ? 1 : -1;
        const next = cur < 0 ? 0 : (cur + step + ORDER.length) % ORDER.length;
        s.setHovered(ORDER[next]);
      } else if ((e.key === 'Enter' || e.key === ' ') && s.hovered) {
        e.preventDefault();
        openBook(s.hovered);
      } else if (e.key === 'Escape' && s.hovered) {
        s.setHovered(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [indexOpen, openBook]);

  const showScene = webgl === true && fontsReady;
  // Phones get a lighter trail so it does not wash over the shelf.
  const glowNarrow = window.matchMedia('(max-width: 760px)').matches;
  const libraryVisible = mode === 'library' || mode === 'focus';
  const fallback = webgl === false;

  return (
    <div className={`app ${fallback ? 'app--fallback' : ''}`} data-mode={mode}>
      {showScene && (
        <Suspense fallback={null}>
          <LibraryScene lite={lite} />
        </Suspense>
      )}
      {showScene && <div className="scene-veil" aria-hidden="true" />}
      {showScene && (
        <GlowCursor
          className="app-glow"
          color="#e2b46a"
          intensity={glowNarrow ? 0.4 : 1.1}
          trailWidth={glowNarrow ? 2 : 3}
          linger={glowNarrow ? 0.8 : 1.2}
          glow={glowNarrow ? 0.5 : 1.1}
          clickBurst
          theme="dark"
          quality="medium"
          enabled={!active}
        />
      )}

      {/* Tall, warm vignette behind the DOM layer so text stays readable */}
      <div className="backdrop" aria-hidden />

      <AnimatePresence>{!introDone && fontsReady && webgl !== null && <Intro key="intro" reduced={reduced} onDone={setIntroDone} />}</AnimatePresence>

      {!fallback && <Masthead visible={introDone && libraryVisible} />}

      {!fallback && <Hud visible={introDone && libraryVisible} onOpenIndex={() => toggleIndex(true)} />}

      {showScene && (
        <div className={`wall-title ${libraryVisible ? '' : 'wall-title--hidden'}`} aria-hidden="true">
          <span>Preethika Miryala</span>
          <strong>Library</strong>
        </div>
      )}
      {!fallback && <Footer visible={introDone && mode === 'library' && !indexOpen} touch={touch} />}

      {!fallback && <Cursor />}

      <AnimatePresence>
        {(fallback || indexOpen) && (
          <IndexPanel key="index" fallback={fallback} onPick={openBook} onClose={fallback ? undefined : () => toggleIndex(false)} />
        )}
      </AnimatePresence>

      {fallback && (
        <div className="fallback-note">
          <p>This browser cannot show the 3D library, so the same books are listed here. Everything inside each book is identical.</p>
        </div>
      )}

      {/* Hover label for keyboard focus, shown as a small line for screen-reader and sighted users */}
      <p className="sr-only" aria-live="polite">
        {hovered ? `Focused on ${SHELF_SPINES.find((s) => s.key === hovered)?.title ?? hovered}. Press Enter to open.` : ''}
      </p>

      {/* Dims everything outside the open book (the book keeps its own colour).
          The catcher behind it closes the book when clicked outside. */}
      <div
        className={`book-dim ${active && bookPhase !== 'closed' ? 'book-dim--on' : ''}`}
        onClick={() => active && closeBook()}
        aria-hidden="true"
      />
      <div
        className={`book-hole ${active && bookPhase !== 'closed' ? 'book-hole--on' : ''}`}
        style={holeRect()}
        aria-hidden="true"
      />

      <AnimatePresence>
        {active && mode === 'reading' &&
          (threeD ? (
            <BookOverlay key={active} id={active} />
          ) : (
            <Reader key={active} id={active} onClose={closeBook} reduced={reduced} />
          ))}
      </AnimatePresence>
    </div>
  );
}
