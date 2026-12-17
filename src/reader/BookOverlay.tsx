import { useEffect, useMemo, useState, type PointerEvent } from 'react';
import { books, type BookId } from '../content';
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
 *
 * There is no toolbar: contents sit on the inside cover, and the small corner
 * arrows, page edges and arrow keys turn the pages. Esc or a click outside closes.
 */
export function BookOverlay({ id }: { id: BookId }) {
  const meta = books.find((b) => b.id === id)!;
  const spreads = useMemo(() => spreadsFor(id), [id]);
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

  // Nothing is shown until the cover has finished opening, so there is no blank flash.
  if (phase !== 'open') return null;

  const aspect = vp.w / vp.h;
  const ppu = pixelsPerUnit(vp.h, readingDistance(aspect));
  const narrow = aspect < 1;
  // Desktop: the spread matches the 3D book. Phones: one page that fits the screen.
  const pageW = Math.min(vp.w * 0.9, 520);
  const pageH = Math.min(vp.h * 0.86, (pageW * BOOK.PH) / BOOK.PW);
  const spreadW = narrow ? pageW : 2 * BOOK.PW * ppu;
  const spreadH = narrow ? pageH : BOOK.PH * ppu;

  const sp = spreads[spread];
  const canPrev = spread > 0;
  const canNext = spread < spreads.length - 1;
  const goToPage = (index: number) => requestSpread(spreadOfPage(index));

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

  return (
    <div className="bookdom" role="dialog" aria-modal="true" aria-label={`${meta.title} book`}>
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

        {canPrev && !turning && (
          <button
            type="button"
            className="bookdom__arrow bookdom__arrow--prev"
            onClick={() => requestSpread(spread - 1)}
            aria-label="Previous page"
          >
            ←
          </button>
        )}
        {canNext && !turning && (
          <button
            type="button"
            className="bookdom__arrow bookdom__arrow--next"
            onClick={() => requestSpread(spread + 1)}
            aria-label="Next page"
          >
            →
          </button>
        )}
      </div>
    </div>
  );
}
