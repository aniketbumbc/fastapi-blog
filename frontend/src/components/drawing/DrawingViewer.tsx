"use client";

import { useCallback, useRef } from "react";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import type { Post } from "@/lib/blog/types";
import { LazyDrawingCanvas } from "./LazyDrawingCanvas";

/** Read-only view of an excalidraw note. Readers can pan and zoom, not edit. */
export function DrawingViewer({ post }: { post: Post }) {
  const api = useRef<ExcalidrawImperativeAPI | null>(null);
  const fitted = useRef(false);

  // The first onChange means the scene has loaded: zoom out if it's too big to fit.
  const fitOnce = useCallback(() => {
    if (fitted.current || !api.current) return;
    fitted.current = true;
    api.current.scrollToContent(undefined, { fitToContent: true, animate: false });
  }, []);

  return (
    <article className="w-full max-w-7xl overflow-hidden rounded-xl border border-grid-strong bg-paper shadow-[0_16px_32px_-12px_rgba(0,0,0,0.45)]">
      <header className="px-6 py-5">
        {post.kicker && <p className="font-body text-sm italic text-ink-soft">{post.kicker}</p>}
        <h1 className="break-words font-display text-4xl font-bold text-marker">{post.title}</h1>
        {post.subtitle && (
          <p className="mt-1 font-body font-bold text-marker-soft">{post.subtitle}</p>
        )}
        {post.markdown && (
          <p className="mt-2 whitespace-pre-line break-words font-body text-ink">{post.markdown}</p>
        )}
        <p className="mt-2 font-body text-sm text-ink-soft">
          {post.author} · {new Date(post.publishedAt).toLocaleDateString()}
          {post.tags?.map((tag) => ` · #${tag}`)}
        </p>
      </header>

      {/* `isolate` keeps Excalidraw's z-indexes below the sticky site header. */}
      <div className="isolate h-[75vh] border-t border-grid-strong">
        <LazyDrawingCanvas
          viewModeEnabled
          excalidrawAPI={(instance) => {
            api.current = instance;
          }}
          initialData={post.drawing ? { ...post.drawing, scrollToContent: true } : null}
          onChange={fitOnce}
        />
      </div>
    </article>
  );
}
