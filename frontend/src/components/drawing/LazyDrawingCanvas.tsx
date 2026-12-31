"use client";

import dynamic from "next/dynamic";
import Loader from "@/components/ui/Loader";

/** DrawingCanvas, loaded in the browser only and just on pages that show a drawing. */
export const LazyDrawingCanvas = dynamic(() => import("./DrawingCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center">
      <Loader />
    </div>
  ),
});
