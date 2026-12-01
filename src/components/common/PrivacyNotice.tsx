import { Lock } from "lucide-react";

export function PrivacyNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] ${
        compact ? "px-3 py-2 text-xs" : "px-4 py-3 text-sm"
      } text-[var(--text-secondary)]`}
      role="note"
    >
      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
      <p>
        Your files and content are processed locally in your browser. We do not upload your files
        to our servers.
      </p>
    </div>
  );
}
