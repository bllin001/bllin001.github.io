# Website Style & Content Guide

This site uses a wide-format (`clamp(60rem, 90vw, 74rem)`) archival broadsheet monograph layout with a unified two-zone opening spread, alternating full-bleed tonal bands, asymmetric sticky-label ledgers, and floating transparent light/dark figures so peer-reviewed research takes visual priority over decorative chrome.

## 1. Color Palette — 60-30-10 Rule (Cobalt Blue, CVD-Safe)

| Role | Light Mode | Dark Mode | Purpose |
| :--- | :--- | :--- | :--- |
| **60% Dominant** | `#f9fafc` (band `#eef2f6`, surface `#f0f4f8`, card `#ffffff`, mat `#dde4ec`) | `#0b1017` (band `#070b10`, surface `#101722`, card `#131c29`, mat `#172130`) | Crisp gallery sheet / deep marine ink |
| **30% Secondary** | `#131921` (muted `#475364`, rule `#cfd8e3`) | `#edf1f5` (muted `#9aa9bc`, rule `#213044`) | Body text, metadata, hairline rules |
| **10% Accent** | `#004a87` (hover `#003462`) | `#73bdf8` (hover `#9bd2fb`) | Primary action, links, active indicators, BibTeX/focus rules (8.8:1 / 9.2:1 AAA) |
| **UI Control Borders** | `#627082` | `#6a7b91` | Input/segmented control outlines (>4.2:1, WCAG 1.4.11) |
| **Paper Figure Plate** | `#ffffff` | `#eef1f5` | Non-inverted light plate behind unpaired raw PDF figures |

- Default follows OS `prefers-color-scheme` via `<meta name="color-scheme" content="light dark">` plus `light-dark()`.
- Links always keep visible underlines (WCAG 1.4.1 — color alone does not distinguish Cobalt links from body ink for low-vision/CVD readers).
- Never introduce rainbow gradients, neon glows, flag stripes, or extra accent hues.

## 2. Typography & Layout

- **Display / Headings:** `Alegreya Variable` (self-hosted via `@fontsource-variable/alegreya`)
- **Body / UI / Tabular Data:** `Source Sans 3 Variable` (self-hosted via `@fontsource-variable/source-sans-3`) with `font-variant-numeric: tabular-nums` (no 3rd monospace font).
- **3-Size Body Discipline:** Below the exempt wordmark (`--text-wordmark`) and page `<h1>` (`--text-display` / `--text-page-title`), every element uses `--text-heading`, `--text-body` (`1.02rem`), or `--text-sm` (`0.875rem`). Differentiate hierarchy by weight, font family, and ink vs. muted color rather than extra intermediate font sizes or bordered category badges.
- **Measure & Grid:** Full-bleed bands with centered `clamp(60rem, 90vw, 74rem)` containers; `62ch` max paragraph width; `viewport-fit=cover` with safe-area padding; no root `font-size` override so `<meta name="text-scale" content="scale">` respects OS Dynamic Type.

## 3. Imagery Policy (Strict Separation)

| Content Type | Approved Visual | Never Do |
| :--- | :--- | :--- |
| **Peer-reviewed journals, conferences & arXiv** | Faithful **real figure from the paper** (`src/assets/pubs/<bibkey>.png`), optionally paired with a dark-mode variant (`<bibkey>-dark.png`) recolored strictly into the 60-30-10 cobalt + charcoal/ink palette via `scripts/pub-figures/build.py` (transparent RGBA floating directly on `--bg`, original sources kept in `scripts/pub-figures/sources/`). Unpaired raw PDF figures fall back to `object-fit: contain` on `--plate` (never inverted in dark mode). | Decorative AI art, invented/altered data, stock imagery, `cover`-cropped plots, CSS-inverted chart colors. |
| **Non-peer-reviewed presentations & talks (MSVSCC, Expo)** | Faithful **content-slide or diagram adaptation** from the author's slides/PDF, optionally paired in the 60-30-10 cobalt + charcoal/ink palette (`src/assets/pubs/<bibkey>.png` or `src/assets/talks/<id>.png` + `-dark.png` via `scripts/pub-figures/build.py`). Real presentation photos or posters stay un-inverted on `--plate`; cropped title slides only as fallback; text-only (`pub-row--textonly`) when no visual material exists. | Decorative AI art, redundant uncropped title slides when a real diagram exists, expiring external hotlinks, counting unrefereed presentations in `Publications`. |
| **Blog posts & outreach (`/writing`)** | Paired transparent **monochrome ink-line + muted cobalt** spot illustrations (`<slug>.png` + `<slug>-dark.png`, 16:9) floating directly on `--bg` for full visual uniformity across all 7 posts. Clean typographic cover if none. | Expiring external hotlinks (`googleusercontent`, `wixstatic`), generic stock graphics, mixed neon graphics. |
| **Homepage `Applied AI Research` & `Recent Blog Posts`** | `Applied AI Research`: dissertation pillar on a cobalt-ruled feature plate above the two open GRA pillars side by side (`src/assets/research/<icon>.png` + `-dark.png`). `Selected Publications` & `/publications` use large readable `clamp(17.5rem, 31vw, 27rem)` (`16:10`) figure plates with click-to-enlarge modal previews (touch-visible zoom cue on coarse pointers). `Recent Blog Posts` (3 posts) uses an asymmetric 2-column Bento showcase; `/writing` (7 posts) uses a symmetric `1 + 3 + 3` editorial grid of elevated plates (`--card-bg`) with transparent spot illustrations. | Mismatched aspect ratios across media grids, nested bordered card cages inside cards. |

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
