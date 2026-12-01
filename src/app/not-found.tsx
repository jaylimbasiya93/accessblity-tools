import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
      <p className="text-sm font-semibold text-[var(--accent)]">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text)]">
        Page not found
      </h1>
      <p className="mt-3 text-base text-[var(--text-secondary)]">
        The accessibility tool or guide you requested could not be found. Browse all 126 tools or
        return to the homepage.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go Home
        </Link>
        <Link
          href="/tools"
          className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text)]"
        >
          Explore Tools
        </Link>
      </div>
    </div>
  );
}
