# Afrilang

Next.js (App Router) + TypeScript + Tailwind CSS v4. Frontend only.

## Getting started

```bash
npm install
npm run dev
```

Scripts: `dev`, `build`, `start`, `lint`, `typecheck`, `format`.

## Fonts

Use any bundled font directly: `font-[Poppins]`, `font-[Open_Sans]` (underscore = space),
or the named shortcuts `font-poppins`, `font-open-sans`, etc.
Bundled: Inter, Poppins, Montserrat, Roboto, Open Sans, Lato, DM Sans, Space Grotesk,
Playfair Display, JetBrains Mono.

To add one: `npm i -D @fontsource/<name>`, import its weights in `src/app/fonts.css`,
and optionally add a `--font-<name>` token in `src/app/globals.css`.

## Structure

```
src/
  app/          routes, layout, global styles, fonts
  components/ui reusable UI primitives
  config/       site-wide constants
  lib/          helpers (cn)
```

## Checks (CI)

`npm run check` runs format check, lint, typecheck and build.

- **Pre-commit** (Husky + lint-staged): formats and lints staged files.
- **Pre-push** (Husky): runs `npm run check`; the push is rejected if anything fails.
- **GitHub Actions** (`.github/workflows/ci.yml`): runs the same checks on every pull request and push to `main`.

Run `git init` before `npm install` so Husky can install the hooks (or run `npm run prepare` afterwards).
To make CI actually block merges, enable branch protection on `main` and require the `check` status.
