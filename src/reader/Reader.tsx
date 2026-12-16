import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, List } from 'lucide-react';
import { books, type BookId } from '../content';
import { pagesFor, bookIcon } from './pages';
import { playPageTurn } from '../sound';
import { paperDataUrl } from '../textures';

interface ReaderProps {
  id: BookId;
  onClose: () => void;
  /** Reduced-motion users get simple fades instead of page turns. */
  reduced: boolean;
}

/**
 * The open book. A leather cover swings open to reveal paper pages, which turn
 * with a 3D rotation. Everything is real text, so screen readers and keyboards
 * get the full content.
 */
export function Reader({ id, onClose, reduced }: ReaderProps) {
  const meta = books.find((b) => b.id === id)!;
  const pages = useMemo(() => pagesFor(id), [id]);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [opened, setOpened] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const shouldReduce = useReducedMotion() || reduced;
  const Icon = bookIcon[id];
  const paper = useMemo(() => paperDataUrl(), []);

  const goTo = (i: number) => {
    if (i === index || i < 0 || i >= pages.length) return;
    setDir(i > index ? 1 : -1);
    setIndex(i);
    if (!shouldReduce) playPageTurn();
  };
  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

  // Cover opens shortly after the book is placed in front of the camera.
  useEffect(() => {
    const t = setTimeout(() => setOpened(true), shouldReduce ? 0 : 450);
    closeRef.current?.focus({ preventScroll: true });
    return () => clearTimeout(t);
  }, [shouldReduce]);

  // Keyboard: arrows turn pages, Escape closes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Drag or swipe across the page to turn it, as with a real book.
  const drag = useRef<number | null>(null);
  const onStageDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, input, textarea, select')) return;
    drag.current = e.clientX;
  };
  const onStageUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    drag.current = null;
    if (start === null) return;
    const dx = e.clientX - start;
    if (dx < -70) next();
    else if (dx > 70) prev();
  };

  const page = pages[index];
  // A page pivots on the spine: forward turns fold away to the left, back turns to the right.
  const variants = {
    enter: (d: number) =>
      shouldReduce
        ? { opacity: 0 }
        : { rotateY: d > 0 ? 110 : -110, opacity: 0.6, transformOrigin: d > 0 ? 'left center' : 'right center' },
    center: { rotateY: 0, opacity: 1, transformOrigin: 'center center' },
    exit: (d: number) =>
      shouldReduce
        ? { opacity: 0 }
        : { rotateY: d > 0 ? -110 : 110, opacity: 0.6, transformOrigin: d > 0 ? 'left center' : 'right center' },
  };

  return (
    <motion.div
      className="reader"
      role="dialog"
      aria-modal="true"
      aria-label={`${meta.title} book`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: shouldReduce ? 0.2 : 0.6 }}
    >
      <motion.div
        className="book"
        // The book turns toward the viewer as it comes off the shelf.
        initial={shouldReduce ? false : { rotateY: 38, x: 200, scale: 0.84, opacity: 0 }}
        animate={{ rotateY: 0, x: 0, scale: 1, opacity: 1 }}
        transition={{ duration: shouldReduce ? 0.2 : 1.1, ease: [0.2, 0.7, 0.2, 1] }}
        style={{ ['--accent' as string]: meta.accent }}
      >
        {/* Leather cover: swings open on the left edge */}
        <motion.div
          className="book__cover"
          aria-hidden={opened}
          initial={false}
          animate={{ rotateY: opened ? -172 : 0 }}
          transition={{ duration: shouldReduce ? 0.01 : 1.4, ease: [0.55, 0.0, 0.2, 1] }}
          style={{ background: meta.color, pointerEvents: opened ? 'none' : 'auto' }}
        >
          <div className="book__cover-inner">
            <span className="book__cover-rule" />
            {Icon && <Icon size={28} strokeWidth={1.2} />}
            <h2>{meta.title}</h2>
            <p>{meta.blurb}</p>
            <span className="book__cover-rule" />
            <button type="button" className="btn btn--ghost" onClick={() => setOpened(true)}>
              Open the book
            </button>
          </div>
        </motion.div>

        {/* Paper */}
        <div className="book__body" style={{ backgroundImage: `url(${paper})` }}>
          <header className="book__head">
            <div>
              <p className="book__kicker">{meta.title}</p>
              <p className="book__pos" aria-live="polite">
                Page {String(index + 1).padStart(2, '0')} of {String(pages.length).padStart(2, '0')}
              </p>
            </div>
            <div className="book__head-actions">
              {index !== 0 && (
                <button type="button" className="icon-btn" onClick={() => goTo(0)} aria-label="Back to contents">
                  <List size={18} strokeWidth={1.5} />
                </button>
              )}
              <button ref={closeRef} type="button" className="icon-btn" onClick={onClose} aria-label="Close book and return to the shelf">
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
          </header>

          <div className="book__stage" onPointerDown={onStageDown} onPointerUp={onStageUp} onPointerLeave={() => (drag.current = null)}>
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.div
                key={`${id}-${index}`}
                className="book__page"
                custom={dir}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: shouldReduce ? 0.15 : 0.7, ease: [0.45, 0.05, 0.25, 1] }}
              >
                <div className="book__content">{page.render({ goTo })}</div>
              </motion.div>
            </AnimatePresence>
          </div>

          <footer className="book__foot">
            <button type="button" className="btn btn--ghost" onClick={prev} disabled={index === 0}>
              <ChevronLeft size={16} strokeWidth={1.6} /> Previous
            </button>
            <span className="book__title-sm">{page.label}</span>
            <button type="button" className="btn btn--ghost" onClick={next} disabled={index === pages.length - 1}>
              Next <ChevronRight size={16} strokeWidth={1.6} />
            </button>
          </footer>
        </div>
      </motion.div>

      <p className="reader__hint">← → turn pages · Esc returns to the shelf</p>
    </motion.div>
  );
}
