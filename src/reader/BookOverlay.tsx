import { useEffect, useMemo, useState, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { books, type BookId } from '../content';
import { pagesFor } from './pages';
import { spreadsFor, spreadOfPage, type Side } from './spreads';
import { useLibrary } from '../store';
import { BOOK, pixelsPerUnit, readingDistance } from '../scene/bookPose';

interface Viewport {
  w: number;
  h: number;
}

/**
 * Real text laid over the open 3D book. The overlay is sized so one page lines up
 * with a page of the 3D model at the reading camera distance, so text and paper
 * move as one. It is hidden during a turn while the paper bends.
 */
export function BookOverlay({ id }: { id: BookId }) {
  const meta = books.find((b) => b.id === id)!;
  const spreads = useMemo(() => spreadsFor(id), [id]);
  const pages = useMemo(() => pagesFor(id), [id]);
  const spread = useLibrary((s) => s.spread);
  const turning = useLibrary((s) => s.turning);
  const phase = useLibrary((s) => s.bookPhase);
  const requestSpread = useLibrary((s) => s.requestSpread);
  const requestClose = useLibrary((s) => s.requestClose);

  const [vp, setVp] = useState<Viewport>(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const onResize = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Keyboard: arrows turn, Escape closes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
      else if (e.key === 'ArrowRight') requestSpread(spread + 1);
      else if (e.key === 'ArrowLeft') requestSpread(spread - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [spread, requestSpread, requestClose]);

  if (phase !== 'open') return null;

  const aspect = vp.w / vp.h;
  const ppu = pixelsPerUnit(vp.h, readingDistance(aspect));
  const spreadW = 2 * BOOK.PW * ppu;
  const spreadH = BOOK.PH * ppu;
  const narrow = aspect < 1;

  const sp = spreads[spread];
  const goToPage = (index: number) => requestSpread(spreadOfPage(index));
  const curPage = pages.findIndex((_, i) => spreadOfPage(i) === spread);

  const onSpreadUp = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea')) return;
    const r = e.currentTarget.getBoundingClientRect();
    requestSpread(e.clientX < r.left + r.width / 2 ? spread - 1 : spread + 1);
  };

  const side = (s: Side, num: number, edge: 'left' | 'right') => {
    if (!s) return <div className={`bookdom__side bookdom__side--${edge} bookdom__side--blank`} />;
    return (
      <div className={`bookdom__side book__page bookdom__side--${edge}`}>
        <div className="book__content">{s.render({ goTo: goToPage })}</div>
        <span className="bookdom__num">{num}</span>
      </div>
    );
  };

  const canPrev = spread > 0;
  const canNext = spread < spreads.length - 1;

  return (
    <div className="bookdom" role="dialog" aria-modal="true" aria-label={`${meta.title} book`}>
      <div className="bookdom__bar">
        <span className="bookdom__title">{meta.title}</span>
        <select
          className="bookdom__select"
          aria-label="Chapter"
          value={curPage >= 0 ? String(curPage) : ''}
          onChange={(e) => goToPage(Number(e.target.value))}
        >
          {curPage < 0 && <option value="">Contents</option>}
          {pages.map((p, i) => (
            <option key={p.label + i} value={i}>
              {p.label}
            </option>
          ))}
        </select>
        <button type="button" className="icon-btn" onClick={requestClose} aria-label="Close book and return to the shelf">
          <X size={18} strokeWidth={1.5} />
        </button>
      </div>

      <div
        className={`bookdom__spread ${turning ? 'bookdom--turning' : ''} ${narrow ? 'bookdom__spread--narrow' : ''}`}
        style={{
          left: (vp.w - spreadW) / 2,
          top: (vp.h - spreadH) / 2,
          width: spreadW,
          height: spreadH,
          ['--ppu' as string]: `${ppu}px`,
        }}
        onPointerUp={onSpreadUp}
      >
        {narrow ? (
          sp?.right ? side(sp.right, 2 * spread + 1, 'right') : side(sp?.left ?? null, 2 * spread, 'left')
        ) : (
          <>
            {side(sp?.left ?? null, 2 * spread, 'left')}
            {side(sp?.right ?? null, 2 * spread + 1, 'right')}
          </>
        )}
      </div>

      <nav className="bookdom__nav" aria-label="Turn pages">
        <button type="button" className="btn btn--ghost" onClick={() => requestSpread(spread - 1)} disabled={!canPrev || turning}>
          <ChevronLeft size={16} strokeWidth={1.6} /> Previous
        </button>
        <span className="bookdom__hint">Click a page edge or use ← → · Esc closes</span>
        <button type="button" className="btn btn--ghost" onClick={() => requestSpread(spread + 1)} disabled={!canNext || turning}>
          Next <ChevronRight size={16} strokeWidth={1.6} />
        </button>
      </nav>
    </div>
  );
}
