"use client";

import { useEffect, useRef } from "react";
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import type { ExcalidrawProps } from "@excalidraw/excalidraw/types";
import { useTheme } from "@/store/theme";

/** Excalidraw needs the browser at import time, so load this file only through
 *  next/dynamic with `ssr: false`. It fills its parent, which must have a height. */
export default function DrawingCanvas(props: ExcalidrawProps) {
  const theme = useTheme((s) => s.mode);
  const wrapper = useRef<HTMLDivElement>(null);

  // Excalidraw uses every wheel event to pan the drawing, which blocks page
  // scrolling. Let the page scroll first; pan once it can't move any further.
  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      const isZoom = e.ctrlKey || e.metaKey;
      const isSideways = e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (isZoom || isSideways) return;

      const page = document.documentElement;
      const canScroll =
        e.deltaY > 0
          ? page.scrollTop + page.clientHeight < page.scrollHeight - 1
          : page.scrollTop > 0;
      if (canScroll) e.stopPropagation();
    };

    // Capture phase, so this runs before Excalidraw's own listener.
    el.addEventListener("wheel", onWheel, { capture: true, passive: true });
    return () => el.removeEventListener("wheel", onWheel, { capture: true });
  }, []);

  return (
    <div ref={wrapper} className="h-full">
      <Excalidraw theme={theme} {...props} />
    </div>
  );
}
