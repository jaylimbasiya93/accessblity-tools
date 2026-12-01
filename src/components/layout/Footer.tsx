import Link from "next/link";
import { CATEGORIES } from "@/data/categories";
import { BrandLogo } from "@/components/common/BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-subtle)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 text-base font-bold text-[var(--text)]">
              <BrandLogo size={28} />
              <span>AccessMate</span>
            </Link>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              Free, browser-local accessibility tools for developers, designers, educators, and
              product teams at accessmate.site. Built around WCAG 2.2.
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              All inspections run locally in your browser—never uploaded to external servers.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--text)]">Categories</h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-muted)]">
              {CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/categories/${cat.slug}`} className="hover:text-[var(--accent)]">
                    {cat.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--text)]">Resources</h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-muted)]">
              <li>
                <Link href="/tools" className="hover:text-[var(--accent)]">
                  All 126 Tools
                </Link>
              </li>
              <li>
                <Link href="/guides" className="hover:text-[var(--accent)]">
                  Accessibility Guides (30)
                </Link>
              </li>
              <li>
                <Link href="/wcag-2-2-guide" className="hover:text-[var(--accent)]">
                  WCAG 2.2 Guide
                </Link>
              </li>
              <li>
                <Link href="/accessibility-checklist" className="hover:text-[var(--accent)]">
                  Accessibility Checklist
                </Link>
              </li>
              <li>
                <Link href="/developer-resources" className="hover:text-[var(--accent)]">
                  Developer Resources
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--text)]">About &amp; Legal</h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-muted)]">
              <li>
                <Link href="/about" className="hover:text-[var(--accent)]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--accent)]">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-[var(--accent)]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[var(--accent)]">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-[var(--accent)]">
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} AccessMate (accessmate.site). Free online accessibility toolkit.</p>
          <p>
            Automated checks assist evaluation and do not guarantee legal or WCAG conformance.
          </p>
        </div>
      </div>
    </footer>
  );
}
