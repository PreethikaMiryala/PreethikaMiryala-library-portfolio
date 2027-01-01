import { useEffect, useRef } from 'react';
import { mountNotebook } from '../notebook/app';
import { notebookFor } from './notebookContent';
import { useLibrary } from '../store';
import { playPageTurn, playThud } from '../sound';
import type { BookId } from '../content';

/**
 * The open book. A thin React host for the framework-free notebook in
 * src/notebook: it mounts once per book and leaves every frame to the notebook.
 */
export function NotebookReader({ id, shelfKey }: { id: BookId; shelfKey: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!host.current) return;
    const nb = notebookFor(id, shelfKey);
    const handle = mountNotebook(host.current, {
      id: shelfKey,
      name: nb.name,
      entries: nb.entries,
      cover: nb.cover,
      add: nb.add,
      breakOnHead: true,
      startSpread: useLibrary.getState().bookmarks[shelfKey] ?? 0,
      onSpread: (i) => useLibrary.getState().setBookmark(shelfKey, i),
      onExit: () => useLibrary.getState().close(),
      sounds: { open: playThud, close: playThud, turn: playPageTurn },
    });
    return () => handle.destroy();
  }, [id, shelfKey]);

  return <div ref={host} className="notebook-host" />;
}
