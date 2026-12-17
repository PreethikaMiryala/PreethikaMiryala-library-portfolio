import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { books, type BookId } from '../content';
import { spreadsFor, spreadOfPage, type Side } from './spreads';
import { useLibrary } from '../store';

/** One page leaf turns about the spine. Phones show one page and slide instead. */
const FLIP_MS = 900;
const NARROW_QUERY = '(max-width: 760px), (orientation: portrait)';

function useNarrow(): boolean {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(NARROW_QUERY);
    const onChange = () => setNarrow(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return narrow;
}

function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface Flip {
  dir: 1 | -1;
  from: number;
  to: number;
  /** Page on the leaf before it turns, and the page on its far side once it has turned. */
  front: Side;
  back: Side;
  /** Pages that stay still under the turning leaf. */
  staticLeft: Side;
  staticRight: Side;
}

/**
 * The open book, drawn in the page with CSS: a brown cover, a parchment block with
 * curved top and bottom edges, a gutter, and a leaf that turns about the spine.
 * Sizes follow the viewport, so the book scales on every screen. Nothing here depends
 * on the 3D model, which stays hidden while a book is open.
 */
export function BookOverlay({ id }: { id: BookId }) {
  const meta = books.find((b) => b.id === id)!;
  const spreads = useMemo(() => spreadsFor(id), [id]);
  const spread = useLibrary((s) => s.spread);
  const setSpread = useLibrary((s) => s.setSpread);
  const requestClose = useLibrary((s) => s.requestClose);
  const phase = useLibrary((s) => s.bookPhase);
  const narrow = useNarrow();

  // Phones: a flat list of pages, one visible at a time. Index = page index, as in spreadsFor.
  const pages = useMemo(() => spreads.flatMap((s) => [s.left, s.right]), [spreads]);
  const [pageIndex, setPageIndex] = useState(() => 2 * spread);
  const [flip, setFlip] = useState<Flip | null>(null);
  const leafRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const last = spreads.length - 1;

  // Keep the store's spread in step with the page on show (bookmarks, contents).
  useEffect(() => {
    if (narrow) setSpread(Math.floor(pageIndex / 2));
  }, [narrow, pageIndex, setSpread]);

  const goTo = (to: number) => {
    if (busy.current || to === spread || to < 0 || to > last) return;
    if (Math.abs(to - spread) !== 1) {
      setSpread(to);
      return;
    }
    busy.current = true;
    if (to > spread) {
      setFlip({
        dir: 1, from: spread, to,
        front: spreads[spread].right, back: spreads[to].left,
        staticLeft: spreads[spread].left, staticRight: spreads[to].right,
      });
    } else {
      setFlip({
        dir: -1, from: spread, to,
        front: spreads[spread].left, back: spreads[to].right,
        staticLeft: spreads[to].left, staticRight: spreads[spread].right,
      });
    }
  };

  // Run the turn with the Web Animations API: transform and opacity only, so it stays
  // on the GPU and does not stutter on phones.
  useEffect(() => {
    if (!flip) return;
    const leaf = leafRef.current;
    if (!leaf) return;
    const ms = reducedMotion() ? 0 : FLIP_MS;
    const turn = leaf.animate(
      [
        { transform: 'rotateY(0deg)' },
        { transform: flip.dir === 1 ? 'rotateY(-180deg)' : 'rotateY(180deg)' },
      ],
      { duration: ms, easing: 'cubic-bezier(0.45, 0.05, 0.25, 1)', fill: 'forwards' },
    );
    const shade = shadeRef.current?.animate(
      [{ opacity: 0 }, { opacity: 0.4 }, { opacity: 0 }],
      { duration: ms, easing: 'ease-in-out' },
    );
    turn.onfinish = () => {
      setSpread(flip.to);
      setFlip(null);
      busy.current = false;
    };
    return () => {
      turn.cancel();
      shade?.cancel();
    };
  }, [flip, setSpread]);

  // Keyboard: arrows turn, Escape closes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
      else if (e.key === 'ArrowRight') narrow ? setPageIndex((p) => Math.min(pages.length - 1, p + 1)) : goTo(spread + 1);
      else if (e.key === 'ArrowLeft') narrow ? setPageIndex((p) => Math.max(0, p - 1)) : goTo(spread - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // The reader fades in once the cover has opened, and fades out as the 3D book closes.
  if (phase !== 'open' && phase !== 'closing') return null;

  const goToPageIndex = (index: number) => {
    if (narrow) setPageIndex(index);
    else goTo(spreadOfPage(index));
  };

  const renderPage = (side: Side, num: number, edge: 'left' | 'right' | 'single') => {
    if (!side) return <div className={`bk__page bk__page--${edge} bk__page--blank`} />;
    return (
      <div className={`bk__page bk__page--${edge}`}>
        <div className="book__content">{side.render({ goTo: goToPageIndex })}</div>
        <span className="bk__num">{num}</span>
      </div>
    );
  };

  const onTap = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea')) return;
    const r = e.currentTarget.getBoundingClientRect();
    const back = e.clientX < r.left + r.width / 2;
    if (narrow) setPageIndex((p) => Math.max(0, Math.min(pages.length - 1, p + (back ? -1 : 1))));
    else goTo(back ? spread - 1 : spread + 1);
  };

  const canPrev = narrow ? pageIndex > 0 : spread > 0 && !flip;
  const canNext = narrow ? pageIndex < pages.length - 1 : spread < last && !flip;
  const prev = () => (narrow ? setPageIndex((p) => Math.max(0, p - 1)) : goTo(spread - 1));
  const next = () => (narrow ? setPageIndex((p) => Math.min(pages.length - 1, p + 1)) : goTo(spread + 1));

  const sp = spreads[spread];
  const currentPage = pages[pageIndex] ?? null;

  let body: ReactNode;
  if (narrow) {
    body = (
      <div key={pageIndex} className="bk__slide">
        {renderPage(currentPage, pageIndex + 1, 'single')}
      </div>
    );
  } else {
    body = (
      <>
        {renderPage(flip ? flip.staticLeft : sp.left, 2 * spread, 'left')}
        {renderPage(flip ? flip.staticRight : sp.right, 2 * spread + 1, 'right')}
        {flip && (
          <div ref={leafRef} className={`bk__leaf bk__leaf--${flip.dir === 1 ? 'fwd' : 'back'}`}>
            <div className={`bk__face bk__face--${flip.dir === 1 ? 'right' : 'left'}`}>
              {flip.front?.render({ goTo: goToPageIndex }) ?? null}
            </div>
            <div className={`bk__face bk__face--back bk__face--${flip.dir === 1 ? 'left' : 'right'}`}>
              {flip.back?.render({ goTo: goToPageIndex }) ?? null}
            </div>
            <div ref={shadeRef} className="bk__shade" />
          </div>
        )}
      </>
    );
  }

  return (
    <div className="bookdom" role="dialog" aria-modal="true" aria-label={`${meta.title} book`}>
      <div className={`bk ${narrow ? 'bk--narrow' : ''} ${phase === 'closing' ? 'bk--out' : 'bk--in'}`} onPointerUp={onTap}>
        <div className="bk__cover" aria-hidden="true" />
        <div className="bk__stage">{body}</div>
        {canPrev && (
          <button type="button" className="bk__arrow bk__arrow--prev" onClick={prev} aria-label="Previous page">
            ←
          </button>
        )}
        {canNext && (
          <button type="button" className="bk__arrow bk__arrow--next" onClick={next} aria-label="Next page">
            →
          </button>
        )}
      </div>
    </div>
  );
}
