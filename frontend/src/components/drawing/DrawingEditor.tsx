"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ExcalidrawImperativeAPI, ExcalidrawProps } from "@excalidraw/excalidraw/types";
import { createBlog, updateBlog } from "@/lib/blog/api";
import { isValidSlug, SLUG_HELP } from "@/lib/blog/buildPost";
import type { Post } from "@/lib/blog/types";
import { useAuth } from "@/store/auth";
import { useToast } from "@/store/toast";
import { LazyDrawingCanvas } from "./LazyDrawingCanvas";

type Props = { mode: "create" | "edit"; initial?: Post };

const field =
  "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-grid-strong dark:bg-paper dark:text-ink dark:focus:border-ink-soft";
const label = "mb-1 block text-xs font-medium uppercase tracking-wide text-neutral-500 dark:text-ink-soft";

export default function DrawingEditor({ mode, initial }: Props) {
  const isEdit = mode === "edit";
  const router = useRouter();
  const currentUser = useAuth((s) => s.currentUser);
  const token = useAuth((s) => s.token);
  const push = useToast((s) => s.push);

  const [form, setForm] = useState({
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    subtitle: initial?.subtitle ?? "",
    kicker: initial?.kicker ?? "",
    tags: initial?.tags?.join(", ") ?? "",
    description: initial?.markdown ?? "",
  });
  // null = untouched, so it follows the logged-in user, who may load after mount.
  const [authorInput, setAuthorInput] = useState<string | null>(initial?.author ?? null);
  const author = authorInput ?? currentUser?.username ?? "";

  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);

  // onChange also fires for selecting and panning, so compare element versions.
  // The first call comes once the saved scene has loaded: that's the baseline.
  const baseline = useRef<number | null>(null);
  const handleCanvasChange = useCallback<NonNullable<ExcalidrawProps["onChange"]>>((elements) => {
    const version = elements.reduce((sum, el) => sum + el.version, 0);
    if (baseline.current === null) baseline.current = version;
    else if (version !== baseline.current) setIsDirty(true);
  }, []);

  // Closing or reloading the tab.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const update =
    (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
      setIsDirty(true);
    };

  const slugError = !isEdit && form.slug.trim() && !isValidSlug(form.slug) ? SLUG_HELP : null;
  const ready =
    !!api && !!form.title.trim() && !!author.trim() && (isEdit || isValidSlug(form.slug));

  const save = async () => {
    if (!api || !ready || saving) return;
    if (!token) {
      setError(`Please log in to ${isEdit ? "save changes" : "publish"}.`);
      return;
    }
    // Excludes deleted elements.
    const elements = api.getSceneElements();
    if (elements.length === 0) {
      setError("Draw something first.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const { serializeAsJSON } = await import("@excalidraw/excalidraw");
      const input = {
        slug: form.slug.trim(),
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        kicker: form.kicker.trim(),
        author: author.trim(),
        tags: form.tags
          .split(",")
          .map((t) => t.trim().replace(/^#/, ""))
          .filter(Boolean),
        markdown: form.description.trim(),
        noteType: "excalidraw" as const,
        // "local" keeps pasted images; "database" would drop them.
        drawing: JSON.parse(serializeAsJSON(elements, api.getAppState(), api.getFiles(), "local")),
      };
      const result = isEdit
        ? await updateBlog(initial!.slug, input, token)
        : await createBlog(input, token);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      push(isEdit ? "Changes saved" : "Published");
      router.push(`/blog/${result.post.slug}`);
    } catch {
      setError("Could not save the drawing. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleExit = (e: React.MouseEvent) => {
    if (isDirty && !window.confirm("You have unsaved changes. Leave without saving?")) {
      e.preventDefault();
    }
  };

  return (
    <div className="flex flex-col bg-neutral-50 lg:h-dvh lg:flex-row dark:bg-paper">
      {/* Hides the site header while this editor is open, so the canvas fills the window. */}
      <style>{"body > header { display: none; }"}</style>

      {/* `isolate` keeps Excalidraw's z-indexes from covering the rest of the page. */}
      <div className="isolate h-[75vh] min-w-0 overflow-hidden lg:h-full lg:flex-1">
        <LazyDrawingCanvas
          excalidrawAPI={setApi}
          initialData={initial?.drawing ? { ...initial.drawing, scrollToContent: true } : null}
          onChange={handleCanvasChange}
        />
      </div>

      {!panelOpen && (
        <button
          type="button"
          onClick={() => setPanelOpen(true)}
          className="hidden w-9 shrink-0 items-center justify-center border-l border-neutral-300 text-sm font-medium text-neutral-600 hover:bg-neutral-100 lg:flex dark:border-grid-strong dark:text-ink-soft dark:hover:bg-grid"
        >
          <span className="[writing-mode:vertical-rl]">Show details &amp; publish</span>
        </button>
      )}

      {/* Hiding applies to wide screens only; on small ones the form sits below the canvas. */}
      <aside
        className={`flex shrink-0 flex-col gap-4 border-neutral-300 p-4 lg:w-72 lg:overflow-y-auto lg:border-l dark:border-grid-strong ${
          panelOpen ? "" : "lg:hidden"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <h1 className="min-w-0 break-words text-lg font-semibold text-neutral-900 dark:text-ink">
            {isEdit ? `Editing "${form.title}"` : "New Excalidraw note"}
          </h1>
          <button
            type="button"
            onClick={() => setPanelOpen(false)}
            className="hidden shrink-0 pt-1 text-sm font-medium text-neutral-600 underline hover:text-neutral-900 lg:block dark:text-ink-soft dark:hover:text-ink"
          >
            Hide
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <label>
            <span className={label}>Title</span>
            <input className={field} value={form.title} onChange={update("title")} />
          </label>
          <label>
            <span className={label}>Slug</span>
            <input
              className={`${field} ${slugError ? "border-red-400 dark:border-marker" : ""}`}
              value={form.slug}
              onChange={update("slug")}
              disabled={isEdit}
              placeholder="my-drawing"
            />
            {slugError && (
              <span className="mt-1 block text-xs text-red-600 dark:text-marker">{slugError}</span>
            )}
          </label>
          <label>
            <span className={label}>Author</span>
            <input
              className={field}
              value={author}
              onChange={(e) => {
                setAuthorInput(e.target.value);
                setIsDirty(true);
              }}
            />
          </label>
          <label>
            <span className={label}>Subtitle</span>
            <input className={field} value={form.subtitle} onChange={update("subtitle")} />
          </label>
          <label>
            <span className={label}>Kicker</span>
            <input className={field} value={form.kicker} onChange={update("kicker")} />
          </label>
          <label>
            <span className={label}>Tags (comma-separated)</span>
            <input
              className={field}
              value={form.tags}
              onChange={update("tags")}
              placeholder="system-design, caching"
            />
          </label>
          <label>
            <span className={label}>Short description (shown on the card)</span>
            <textarea
              className={`${field} resize-none`}
              rows={4}
              value={form.description}
              onChange={update("description")}
            />
          </label>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-marker/10 dark:text-marker"
          >
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={save}
            disabled={!ready || saving}
            className="rounded-md bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-600 disabled:opacity-40"
          >
            {saving
              ? isEdit
                ? "Saving…"
                : "Publishing…"
              : isEdit
                ? "Save changes → view"
                : "Publish → view"}
          </button>
          <Link
            href={isEdit ? `/blog/${initial!.slug}` : "/blog/new"}
            onClick={handleExit}
            className="text-sm font-medium text-neutral-600 underline hover:text-neutral-900 dark:text-ink-soft dark:hover:text-ink"
          >
            Cancel
          </Link>
        </div>
      </aside>
    </div>
  );
}
