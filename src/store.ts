import { create } from 'zustand';
import type { BookId } from './content';

export type Mode = 'library' | 'focus' | 'reading';
/** Where the 3D book is in its life: lifted off the shelf, open, or going back. */
export type BookPhase = 'closed' | 'opening' | 'open' | 'closing';

interface LibraryState {
  /** Which book is currently open in the reader (null = library view). */
  active: BookId | null;
  /** The shelf spine that was picked (Project 1–5 share one book id). */
  activeKey: string | null;
  mode: Mode;
  hovered: string | null;
  /** Book the cursor is currently over, used for the custom cursor. */
  dragging: BookId | null;
  night: boolean;
  /** The pendant lamp, switched on and off by its pull-cord. */
  lampOn: boolean;
  muted: boolean;
  /** WebGL is usable and the device is not flagged as low-power. */
  immersive: boolean;
  reducedMotion: boolean;
  introDone: boolean;
  /** Object the camera is focusing on in the library view (e.g. the clock). */
  focus: 'clock' | null;
  /** 3D book state. `spread` is the spread on show; `targetSpread` is where the reader wants to go. */
  bookPhase: BookPhase;
  spread: number;
  targetSpread: number;
  spreadCount: number;
  turning: boolean;
  /** Spread each book was last left on, so reopening resumes the reading position. */
  bookmarks: Partial<Record<BookId, number>>;
  open: (id: BookId, key?: string) => void;
  close: () => void;
  requestClose: () => void;
  finishClose: () => void;
  setMode: (m: Mode) => void;
  setHovered: (key: string | null) => void;
  setDragging: (id: BookId | null) => void;
  setFocus: (f: 'clock' | null) => void;
  setBookPhase: (p: BookPhase) => void;
  setSpread: (n: number) => void;
  setSpreadCount: (n: number) => void;
  setTurning: (v: boolean) => void;
  requestSpread: (n: number) => void;
  toggleNight: () => void;
  toggleLamp: () => void;
  toggleMuted: () => void;
  setImmersive: (v: boolean) => void;
  setReducedMotion: (v: boolean) => void;
  setIntroDone: () => void;
}

export const useLibrary = create<LibraryState>((set, get) => ({
  active: null,
  activeKey: null,
  mode: 'library',
  hovered: null,
  dragging: null,
  night: true,
  lampOn: true,
  muted: true,
  immersive: true,
  reducedMotion: false,
  introDone: false,
  focus: null,
  bookPhase: 'closed',
  spread: 0,
  targetSpread: 0,
  spreadCount: 1,
  turning: false,
  bookmarks: {},
  open: (id, key) => {
    const start = get().bookmarks[id] ?? 0;
    set({ active: id, activeKey: key ?? id, mode: 'focus', bookPhase: 'opening', spread: start, targetSpread: start, turning: false, hovered: null });
  },
  close: () => set({ active: null, activeKey: null, mode: 'library', bookPhase: 'closed' }),
  requestClose: () => {
    const s = get();
    if (!s.active || s.bookPhase === 'closing') return;
    set({ bookPhase: 'closing', mode: 'focus', bookmarks: { ...s.bookmarks, [s.active]: s.spread } });
  },
  finishClose: () => set({ active: null, activeKey: null, mode: 'library', bookPhase: 'closed', turning: false }),
  setMode: (mode) => set({ mode }),
  setHovered: (hovered) => set({ hovered }),
  setDragging: (dragging) => set({ dragging }),
  setFocus: (focus) => set({ focus }),
  setBookPhase: (bookPhase) => set({ bookPhase }),
  setSpread: (spread) => set({ spread, targetSpread: spread }),
  setSpreadCount: (spreadCount) => set({ spreadCount }),
  setTurning: (turning) => set({ turning }),
  requestSpread: (n) => {
    const max = Math.max(0, get().spreadCount - 1);
    set({ targetSpread: Math.min(max, Math.max(0, n)) });
  },
  toggleNight: () => set((s) => ({ night: !s.night })),
  toggleLamp: () => set((s) => ({ lampOn: !s.lampOn })),
  toggleMuted: () => set((s) => ({ muted: !s.muted })),
  setImmersive: (immersive) => set({ immersive }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setIntroDone: () => set({ introDone: true }),
}));
