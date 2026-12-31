import Link from "next/link";

const NOTE_TYPES = [
  {
    href: "/blog/new/markdown",
    badge: "MD",
    title: "Markdown Note",
    description: "Write in markdown and publish it as a notebook you can flip through.",
  },
  {
    href: "/blog/new/excalidraw",
    badge: "Excali",
    title: "Excalidraw Note",
    description: "Sketch diagrams and ideas on a free-form drawing canvas.",
  },
];

export default function NewNotePage() {
  return (
    <main className="min-h-screen bg-canvas px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-4xl font-bold text-marker">Start writing</h1>
        <p className="mt-1 font-body text-ink-soft">What kind of note is this?</p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {NOTE_TYPES.map((type) => (
            <Link
              key={type.href}
              href={type.href}
              className="rounded-xl border border-grid-strong bg-paper p-6 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.35)] transition hover:-translate-y-0.5 hover:border-accent"
            >
              <span className="rounded-full border border-ink-soft/40 px-3 py-1 font-body text-[13px] text-ink-soft">
                {type.badge}
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold text-ink">{type.title}</h2>
              <p className="mt-2 font-body text-[15px] leading-snug text-ink-soft">
                {type.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
