# Brian Llinás — Personal Website

Calm, single-column academic website built with **Astro 7** and deployed to GitHub Pages (`https://bllin001.github.io`).

## Structure

```text
/
├── public/                 Static assets (favicon, web-safe CV PDF)
├── src/
│   ├── assets/             Optimized portrait, real PDF paper figures, light/dark blog ink spots
│   ├── components/         Header, Footer, PublicationRow, WritingCard
│   ├── content/writing/    Markdown entries for external posts & native essays
│   ├── data/               Sanitized publications.bib, pub-meta.json, *.yaml, cv.json
│   ├── layouts/            Layout.astro & Distill-style EssayLayout.astro
│   ├── pages/              /, /publications, /blog, /blog/[slug], /cv (/media, /writing -> /blog)
│   ├── styles/             global.css (60-30-10 Cobalt Blue tokens, @layer, light/dark)
│   └── utils/              BibTeX parser & site constants
├── STYLE_GUIDE.md          Design tokens, imagery rules, and content workflow
└── astro.config.mjs
```

## Commands

```sh
npm install
npm run dev
npm run build
npm run preview
```

See [STYLE_GUIDE.md](./STYLE_GUIDE.md) before adding publications, blog posts, or layout edits.
