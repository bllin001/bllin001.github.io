## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Design & Content Guidelines

Read [STYLE_GUIDE.md](./STYLE_GUIDE.md) before modifying layout components, colors, typography, imagery, or adding publications/writing entries.

- **Public/private boundary:** Only commit sanitized, public, citable publications to `src/data/publications.bib` (no submitted manuscripts, target venues, or works in progress). Never publish a phone number in `public/CV_EN_Brian_Llinas.pdf`.
- **Single source of truth:** Papers live in `src/data/publications.bib` + `src/data/pub-meta.json`; non-paper updates live in `src/data/*.yaml`; blog posts and essays live in `src/content/writing/*.md`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
