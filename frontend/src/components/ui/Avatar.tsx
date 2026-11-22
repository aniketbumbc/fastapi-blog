"use client";
import { useState } from "react";
import { cn } from "@/lib/cn";

/** Shown when a user has no profile picture, or theirs fails to load
 *  (e.g. image storage is down). Lives in /public so it never depends on Supabase. */
export const DEFAULT_AVATAR = "/default-avatar.svg";

export default function Avatar({ src, size = 38, alt = "", ring }: { src?: string; size?: number; alt?: string; ring?: boolean }) {
  // Remember which URL failed so we switch to the default instead of showing
  // the browser's broken-image icon. Keyed by src so a new picture gets a fresh try.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageSrc = src && failedSrc !== src ? src : DEFAULT_AVATAR;

  return (
    <span
      className={cn(
        "inline-block shrink-0 overflow-hidden rounded-full",
        ring && "ring-2 ring-accent ring-offset-2"
      )}
      style={{ width: size, height: size }}
    >
      <img
        src={imageSrc}
        alt={alt}
        width={size}
        height={size}
        className="h-full w-full object-cover"
        onError={() => {
          if (src && imageSrc === src) setFailedSrc(src);
        }}
      />
    </span>
  );
}
