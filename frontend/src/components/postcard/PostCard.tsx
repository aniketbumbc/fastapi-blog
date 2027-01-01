import Link from "next/link";
import type { BlogSummary } from "@/lib/blog/types";
import Avatar from "@/components/ui/Avatar";

export function PostCard({ post }: { post: BlogSummary }) {
  const tag = post.tags?.[0] ?? null;
  const isDrawing = post.noteType === "excalidraw";
  return (
    <div className="group relative h-full overflow-hidden rounded-xl border border-grid-strong/70 bg-highlight shadow-[0_10px_24px_-12px_rgba(0,0,0,0.35)] transition-shadow hover:shadow-[0_16px_32px_-12px_rgba(0,0,0,0.45)]">
      <Link href={`/blog/${post.slug}`} className="block h-full bg-highlight">
        <span aria-hidden className="absolute inset-y-0 left-7 w-px bg-margin-line/70" />
        <div className="absolute left-3 top-4 z-10 -rotate-6 rounded-full ring-2 ring-paper shadow-[0_4px_10px_-2px_rgba(0,0,0,0.4)]">
          <Avatar src={post.authorAvatarUrl} alt={post.author} size={36} />
        </div>
        <div className="relative h-full py-4 pl-16 pr-6 bg-highlight shadow-[0_8px_18px_-6px_rgba(0,0,0,0.4)]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              {post.kicker && (
                <p className="font-body text-[13px] italic text-ink-soft">{post.kicker}</p>
              )}

              <h2 className="relative mt-1 w-fit font-display text-[27px] font-bold leading-[1.05] text-marker">
                {post.title}
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-0 right-0 h-[5px] rotate-[-0.5deg] rounded-[40%_60%_55%_45%] bg-marker/70"
                />
              </h2>
            </div>
            <span
              className={`shrink-0 rounded-full px-3 py-1 font-body text-[13px] text-white ${
                isDrawing ? "bg-violet-700" : "bg-orange-700"
              }`}
            >
              {isDrawing ? "Excali" : "MD"}
            </span>
          </div>

          {post.subtitle && (
            <p className="mt-2.5 font-body text-[15px] font-bold text-marker-soft">
              {post.subtitle}
            </p>
          )}

          <p className="mt-1.5 line-clamp-2 font-body text-[15px] leading-snug text-ink">
            {post.preview}
          </p>

          <div className="mt-3 flex items-center justify-between">
            {tag ? (
              <span className="rounded-full border border-ink-soft/40 px-3 py-1 font-body text-[13px] text-ink-soft">
                #{tag}
              </span>
            ) : (
              <span />
            )}
            <span className="font-body text-[13px] text-ink-soft">
              {new Date(post.publishedAt).toLocaleDateString()}
              {/* Reading time only counts written text, so it means nothing for a drawing. */}
              {!isDrawing && ` · ${post.readingTime}`}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}