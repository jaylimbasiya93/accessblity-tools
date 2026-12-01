# AccessMate (`accessmate.site`) — Free Browser-Local Accessibility & WCAG 2.2 Toolkit

AccessMate is a Next.js App Router web application offering **126 functional accessibility tools** across **10 categories**, **30 educational guides**, and interactive WCAG 2.2 compliance workflows—running 100% locally in the browser with no backend, database, or paid APIs.

## Tech Stack

- **Framework**: Next.js 15 (App Router, TypeScript strict mode)
- **Styling**: Tailwind CSS v4 with CSS variable design tokens (Light default + Dark mode)
- **Icons**: Lucide React
- **Client-Side Libraries**:
  - `axe-core` (dynamically imported only when deep-scanning HTML snippets)
  - `pdfjs-dist` (dynamically imported with local `/pdf.worker.min.mjs` for read-only PDF inspection)
  - `dompurify` (sanitizes untrusted HTML previews before rendering)
  - `jszip` (client-side ZIP report bundle creation)
  - `zod` (input validation)

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Quality & Production Verification

```bash
npm run typecheck
npm run lint
npm run build
```

## Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project in Vercel (zero backend or environment variables required).
3. Optional: set `NEXT_PUBLIC_SITE_URL` (defaults to `https://accessmate.site`) for canonical URLs and `sitemap.xml`.
4. Deploy—all 126 tool pages, 10 category pages, and 30 guide pages are statically generated at build time.

## Privacy & Limitations

- All HTML, color, image, typography, and PDF inspections happen locally in browser memory.
- Automated checks assist evaluation and do not guarantee full WCAG 2.2 conformance or legal compliance.
- PDF.js inspects metadata, outlines, extractable text, and structure trees where present; it does not perform full PDF/UA (ISO 14289) validation.
