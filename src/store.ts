import { create } from 'zustand';
import type { BookId } from './content';

export type Mode = 'library' | 'focus' | 'reading';

interface LibraryState {
  /** Which book is currently open in the reader (null = library view). */
  active: BookId | null;
  /** The shelf spine that was picked (the project books share one book id). */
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
  /** True once the 3D room has compiled and drawn its first frames; the intro waits for it. */
  sceneReady: boolean;
  /** Object the camera is focusing on in the library view (e.g. the clock). */
  focus: 'clock' | null;
  /** Spread each notebook was last left on, keyed by shelf key, so reopening resumes the reading position. */
  bookmarks: Partial<Record<string, number>>;
  open: (id: BookId, key?: string) => void;
  close: () => void;
  setMode: (m: Mode) => void;
  setHovered: (key: string | null) => void;
  setDragging: (id: BookId | null) => void;
  setFocus: (f: 'clock' | null) => void;
  setBookmark: (key: string, spread: number) => void;
  toggleNight: () => void;
  toggleLamp: () => void;
  toggleMuted: () => void;
  setImmersive: (v: boolean) => void;
  setReducedMotion: (v: boolean) => void;
  setIntroDone: () => void;
  setSceneReady: () => void;
}

export const useLibrary = create<LibraryState>((set) => ({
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
  sceneReady: false,
  focus: null,
  bookmarks: {},
  open: (id, key) => set({ active: id, activeKey: key ?? id, mode: 'focus', hovered: null }),
  close: () => set({ active: null, activeKey: null, mode: 'library' }),
  setMode: (mode) => set({ mode }),
  setHovered: (hovered) => set({ hovered }),
  setDragging: (dragging) => set({ dragging }),
  setFocus: (focus) => set({ focus }),
  setBookmark: (key, spread) => set((s) => ({ bookmarks: { ...s.bookmarks, [key]: spread } })),
  toggleNight: () => set((s) => ({ night: !s.night })),
  toggleLamp: () => set((s) => ({ lampOn: !s.lampOn })),
  toggleMuted: () => set((s) => ({ muted: !s.muted })),
  setImmersive: (immersive) => set({ immersive }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setIntroDone: () => set({ introDone: true }),
  setSceneReady: () => set({ sceneReady: true }),
}));
