# Aditi Raj — Intelligence in Motion

Personal portfolio: a Next.js website plus an A4 PDF, both generated from one content file.

## Requirements
- Node.js 20.9 or newer
- Google Chrome (only for building the PDF)

## Install and develop
```bash
npm install
npm run dev        # http://localhost:3000
```

## Production build
```bash
npm run typecheck
npm run build
npm start
```

## Updating content
Almost all text lives in `src/data/content.json`. Edit it, then rebuild the site and the PDF.
- A new project also needs artwork in `src/components/Plate.tsx` (keyed by its `slug`).
- Section headings are in `src/app/page.tsx`.

## PDF portfolio
```bash
npm run pdf
npm run pdf -- --works=esg-automation,fake-review-detection,udyamai --out=pdf/output/application.pdf
```
Up to five works, in the order given. Slugs: `esg-automation`, `fake-review-detection`, `udyamai`,
`predictive-maintenance`, `labour-force-analysis`. The build fails if a page would be cropped.
Set `CHROME_PATH` if Chrome is not in its default location.

## Structure
```
src/app          routes, metadata, social image, sitemap
src/components   hero canvas, diagrams, navigation, effects
src/data         content.json
pdf              PDF generator and output
```

## Design notes
Type: Shippori Mincho, Instrument Sans, IBM Plex Mono (all SIL Open Font Licence, self-hosted).
Colour: dark pink (#970747) and white. Motion uses CSS, Lenis smooth scrolling and a 2D canvas for the hero network. `prefers-reduced-motion` is respected.

## Content rules
Publish only claims that can be supported. Never add confidential internship material, company code,
documents, API keys or credentials. Case-study diagrams are conceptual.

Deployment steps: see [DEPLOYMENT.md](DEPLOYMENT.md).
