/** Types for the framework-free notebook (src/notebook/app.js). */
export type NotebookEntry =
  | { kind: 'print'; src: string; alt?: string; tag?: string; note?: string; head?: string; span?: 1 | 2 }
  | {
      kind: 'text';
      text?: string;
      tag?: string;
      body?: string | string[];
      list?: (string | { label: string; sub?: string })[];
      links?: { label: string; href: string | null }[];
      code?: string;
      head?: string;
      span?: 1 | 2;
    }
  | { kind: 'add'; label?: string; note?: string; head?: string; span?: 1 | 2 };

export type CoverName = 'black' | 'navy' | 'red' | 'green' | 'tan';

export interface NotebookOptions {
  id?: string;
  name?: string;
  entries?: NotebookEntry[];
  cover?: CoverName;
  /** Shown in the next free slot as a dashed frame. */
  add?: NotebookEntry | null;
  /** Start a new page whenever an entry's heading changes. */
  breakOnHead?: boolean;
  startSpread?: number;
  onExit?: () => void;
  onSpread?: (spread: number) => void;
  sounds?: { open?: () => void; close?: () => void; turn?: () => void };
}

export interface NotebookHandle {
  open(): void;
  close(): void;
  destroy(): void;
}

export function mountNotebook(host: HTMLElement, opts: NotebookOptions): NotebookHandle;
