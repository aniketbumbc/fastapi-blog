"use client";
import { useState } from "react";
import { cn } from "@/lib/cn";

// Post cover image. Always renders the striped placeholder underneath; if the
// image fails to load (e.g. image storage is down) it is removed and the
// placeholder shows instead of an empty box.
export default function CoverImage({ src, alt = "", className }: { src?: string; alt?: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = !!src && failedSrc !== src;

  return (
    <div className={cn("overflow-hidden placeholder-stripes", className)}>
      {showImage && (
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      )}
    </div>
  );
}
