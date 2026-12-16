import { create } from 'zustand';
import type { BookId } from './content';

export type Mode = 'library' | 'focus' | 'reading';

interface LibraryState {
  /** Which book is currently open in the reader (null = library view). */
  active: BookId | null;
  mode: Mode;
  hovered: BookId | null;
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
  open: (id: BookId) => void;
  close: () => void;
  setMode: (m: Mode) => void;
  setHovered: (id: BookId | null) => void;
  setDragging: (id: BookId | null) => void;
  toggleNight: () => void;
  toggleLamp: () => void;
  toggleMuted: () => void;
  setImmersive: (v: boolean) => void;
  setReducedMotion: (v: boolean) => void;
  setIntroDone: () => void;
}

export const useLibrary = create<LibraryState>((set) => ({
  active: null,
  mode: 'library',
  hovered: null,
  dragging: null,
  night: true,
  lampOn: true,
  muted: true,
  immersive: true,
  reducedMotion: false,
  introDone: false,
  open: (id) => set({ active: id, mode: 'focus' }),
  close: () => set({ active: null, mode: 'library' }),
  setMode: (mode) => set({ mode }),
  setHovered: (hovered) => set({ hovered }),
  setDragging: (dragging) => set({ dragging }),
  toggleNight: () => set((s) => ({ night: !s.night })),
  toggleLamp: () => set((s) => ({ lampOn: !s.lampOn })),
  toggleMuted: () => set((s) => ({ muted: !s.muted })),
  setImmersive: (immersive) => set({ immersive }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setIntroDone: () => set({ introDone: true }),
}));
