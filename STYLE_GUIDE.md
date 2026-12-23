# Website Style & Content Guide

This site follows a calm, single-column (`clamp(48rem, 42rem + 12vw, 56rem)`), print-inspired academic aesthetic so peer-reviewed research always takes priority over blog posts or decorative chrome.

## 1. Color Palette — 60-30-10 Rule (Cobalt Blue, CVD-Safe)

| Role | Light Mode | Dark Mode | Purpose |
| :--- | :--- | :--- | :--- |
| **60% Dominant** | `#fdfcfa` (surface `#f6f4ef`) | `#111419` (surface `#171b22`) | Warm cotton paper / deep night ink |
| **30% Secondary** | `#1f2429` (muted `#57606a`, rule `#e2ded5`) | `#e8eae6` (muted `#9ca5b0`, rule `#2a313b`) | Body text, metadata, hairline rules |
| **10% Accent** | `#00508c` | `#6eb4f0` | Links, active indicators, BibTeX/focus rules (8.11:1 / 8.30:1 AAA) |
| **UI Control Borders** | `#767f8a` | `#6d7887` | Input/button outlines (3.96:1 / 4.12:1, WCAG 1.4.11) |
| **Paper Figure Plate** | `#ffffff` | `#f0eee9` | Non-inverted light plate behind real PDF figures |

- Default follows OS `prefers-color-scheme` via `<meta name="color-scheme" content="light dark">` plus `light-dark()`.
- Links always keep visible underlines (WCAG 1.4.1 — color alone does not distinguish Cobalt links from body ink for low-vision/CVD readers).
- Never introduce rainbow gradients, neon glows, flag stripes, or extra accent hues.

## 2. Typography & Layout

- **Display / Headings:** `Alegreya Variable` (self-hosted via `@fontsource-variable/alegreya`)
- **Body / UI:** `Source Sans 3 Variable` (self-hosted via `@fontsource-variable/source-sans-3`)
- **Monospace (BibTeX):** System monospace stack
- **Measure & Grid:** Single `clamp(48rem, 42rem + 12vw, 56rem)` column (`768px`–`896px`) across all routes; `66ch` max paragraph width; `viewport-fit=cover` with safe-area padding; no root `font-size` override so `<meta name="text-scale" content="scale">` respects OS Dynamic Type.

## 3. Imagery Policy (Strict Separation)

| Content Type | Approved Visual | Never Do |
| :--- | :--- | :--- |
| **Peer-reviewed journals, conferences & arXiv** | Faithful **real figure from the paper** (`src/assets/pubs/<bibkey>.png`), optionally paired with a dark-mode variant (`<bibkey>-dark.png`) recolored strictly into the 60-30-10 cobalt + charcoal/ink palette via `scripts/pub-figures/build.py` (transparent RGBA on `--bg`, original sources kept in `scripts/pub-figures/sources/`). Unpaired raw PDF figures fall back to `object-fit: contain` on `--plate` (never inverted in dark mode). | Decorative AI art, invented/altered data, stock imagery, `cover`-cropped plots, CSS-inverted chart colors. |
| **Non-peer-reviewed presentations & talks (MSVSCC, Expo)** | Faithful **content-slide or diagram adaptation** from the author's slides/PDF, optionally paired in the 60-30-10 cobalt + charcoal/ink palette (`src/assets/pubs/<bibkey>.png` or `src/assets/talks/<id>.png` + `-dark.png` via `scripts/pub-figures/build.py`). Real presentation photos or posters stay un-inverted on `--plate`; cropped title slides only as fallback; text-only (`pub-row--textonly`) when no visual material exists. | Decorative AI art, redundant uncropped title slides when a real diagram exists, expiring external hotlinks, counting unrefereed presentations in `Publications`. |
| **Blog posts & outreach (`/writing`)** | Paired transparent **monochrome ink-line + muted cobalt** spot illustrations (`<slug>.png` + `<slug>-dark.png`, 16:9) for full visual uniformity across all 7 posts. Clean typographic cover if none. | Expiring external hotlinks (`googleusercontent`, `wixstatic`), full-width homepage hero banners, mixed neon graphics. |
| **Homepage `Applied AI Research` & `Recent Blog Posts`** | `Applied AI Research`: 3 paired ink-line illustrations (`src/assets/research/<icon>.png` + `-dark.png`). `Recent Blog Posts` & `/writing`: share the same `10.5rem` (`16:10`) media-row template (`--media-col`, `--media-gap-col`, `--media-aspect`) as `Selected Publications` and `/publications`. | Mismatched thumbnail widths or aspect ratios across media-row lists. |

### Locked Editorial Ink Illustration Prompt Template

> Minimalist editorial ink-line spot illustration (16:9 landscape), fine charcoal ink lines (`#1f2429`) with sparse delicate stippling on solid flat warm off-white background (`#f8f7f3`), tiny restrained accents of muted cobalt blue (`#00508c`) only. Open whitespace around a single centered subject. No text, letters, numbers, borders, shadows, gradients, or neon glow.

After generating, run the transparent light/dark pair script to produce `<slug>.png` and `<slug>-dark.png` in `src/assets/writing/`.

## 4. Content Maintenance (Zero Manual HTML)

- **Adding a paper:** Add the verified BibTeX entry to `src/data/publications.bib` (published, accepted/citable, or arXiv only — **never** submitted/WIP or double-blind target venues). Optionally add a cropped hero figure to `src/assets/pubs/<key>.png` (and matching `<key>-dark.png` for adaptive light/dark rendering — see `scripts/pub-figures/build.py`) and wire `newsLabel` (short homepage `Recent` phrase), `code`, `software` (`{ label, href }`), `data`, `repro`, `slides`, `blog`, `featured`, and `thumbAlt` in `src/data/pub-meta.json`.
- **Adding a non-paper milestone:** Append an entry to `src/data/milestones.yaml` (`kind`: `milestone`, `service`, `award`, `talk`, or `software`; optional `links` array for multi-artifact items).
- **Adding a talk or poster:** Append an entry to `src/data/talks.yaml` (keeps unrefereed talks separate from `publications.bib`). Talks render under `/publications#talks`, cross-list on `/cv`, and merge automatically into `/` `Recent` (newest 5 visible, remaining history inside `<details>` `"Show older updates (N)"`).
- **Homepage Research Focus:** Keep the three AI / generative AI pillars (`archive`, `autonomous`, `simulation` paired ink-line illustrations in `src/assets/research/`) in `src/data/research.yaml` high-level and free of submitted/WIP manuscript acronyms.
- **Homepage Recent Blog Posts:** Automatically shows the newest 3 posts from `src/content/writing/` (no `featured` flag needed).
- **Adding an external blog post:** Create `src/content/writing/YYYY-MM-DD-slug.md` with `externalUrl`.
- **Adding a native Distill-style essay:** Create `src/content/writing/YYYY-MM-DD-slug.md` **without** `externalUrl` and write the Markdown body below the frontmatter. Optional `marginNote` and `bibtex` fields automatically render in `EssayLayout.astro`.
- **Updating teaching, service, grants, software, or CV summary:** Edit `src/data/teaching.yaml`, `src/data/service.yaml`, `src/data/grants.yaml`, or `src/data/cv.json`. Replace `public/CV_EN_Brian_Llinas.pdf` only with a web-safe compiled PDF (no phone number, no unpublished target venues).
- **Social previews & discovery:** `public/og-card.png` (1200×630 two-column editorial card, served with `?v=2` cache-busting query string) backs OpenGraph/X cards, `public/profile-photo.jpg` (960×960) backs `Person` JSON-LD `image`, page routes emit cross-referenced Schema.org `@graph` JSON-LD (`WebSite`, `Person`, `ProfilePage`, `CollectionPage`, `ScholarlyArticle`, `BlogPosting`, `BreadcrumbList`), and `src/pages/sitemap.xml.ts` + `public/robots.txt` expose trailing-slash canonical URLs with truthful `<lastmod>` dates and zero extra dependencies.
