"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { BlogSummary } from "@/lib/blog/types";
import { fetchBlogSummaries } from "@/lib/blog/api";
import { PostCard } from "@/components/postcard/PostCard";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; posts: BlogSummary[] };

export default function BlogIndexPage() {
  const [state, setState] = useState<State>({ status: "loading" });
  // Changing this fetches again.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchBlogSummaries(100) // the most the API returns at once
      .then((posts) => {
        if (!cancelled) setState({ status: "ready", posts });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error" });
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  };

  return (
    <main className="min-h-screen bg-canvas p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-display text-4xl font-bold text-marker">Write-Ups</h1>
            <p className="font-body text-ink-soft">Notes from the notebook.</p>
          </div>
          <Link
            href="/blog/new"
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:brightness-95"
          >
            New post
          </Link>
        </div>

        {state.status === "loading" ? (
          <div className="flex justify-center py-8">
            <Loader />
          </div>
        ) : state.status === "error" ? (
          <div className="flex flex-col items-start gap-3">
            <p className="font-body text-ink-soft">Could not load posts.</p>
            <Button type="button" variant="secondary" onClick={retry}>
              Try again
            </Button>
          </div>
        ) : state.posts.length === 0 ? (
          <p className="font-body text-ink-soft">
            Nothing published yet.{" "}
            <Link href="/blog/new" className="underline">
              Write your first post
            </Link>
            .
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {state.posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
