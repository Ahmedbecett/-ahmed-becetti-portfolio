# Vercel deployment runbook

Project: `ahmed-becetti` (`prj_kZQyzMAA4gc25vQAHul5X9HzVH4U`)
Team: `team_YCGVFOkWo0Kktd4rv4UYfwVa`
Current production URL: https://ahmed-becetti.vercel.app

## Local validation before any upload

```bash
cd ~/ahmed-becetti
npm run pack
npm run build
npm run test:site
```

`npm run pack` creates integrity-checked manifest parts under `packed/files*.txt`. Each manifest entry is `path|sha256|base64(gzip(file))`, or `path|sha256|br:<base64(Brotli(file))>` when gzip would exceed the part-size limit. Entries are separated by semicolons. `npm run build` decompresses and verifies every entry, renders the three localized pages from `data/projects.json`, copies self-hosted fonts from the pinned Fontsource packages, and generates the social/PWA images; the owner-confirmed local portrait is committed as the profile image. `npm run test:site` checks output HTML, localized metadata, all 11 project cards, their local media, internal links, JSON-LD, fonts and responsive/theme CSS.

The build reads every current manifest entry (the exact count can change when public sources change), validates their SHA-256 checksums, verifies all referenced project media, creates a full-resolution WebP variant of Steven’s portrait from the original PNG, renders the trilingual portfolio and generated About/discovery/guide/contact pages, copies nine self-hosted font files, and generates the Open Graph/PWA images. `vercel.json` runs the same pack/build/test chain as its deployment build command so Vercel checks the latest source, not stale manifests.

## Inline Vercel connector payload

For Git deployments, push the complete source tree (including `public/images/ahmed-becetti.jpg`) and exclude `.media-source/`, `.deploy-b64/`, and `node_modules/`. The optional inline helper rejects files that exceed its field size limit, including the current portrait; use a complete Git deployment instead. If a future portrait fits, `npm run prepare:deploy` regenerates `.deploy-b64/files.json` and `.deploy-b64/payload-index.json`. The JSON contains one entry per deployed file, with all three required fields: `file`, `data` and `encoding: "base64"`. The helper also writes one-line base64 files under `.deploy-b64/` and fails if any individual field reaches the inline safety limit.

Upload these source files:

- `package.json`
- `package-lock.json`
- `vercel.json`
- `scripts/build-images.mjs` — 487-byte bootstrap
- `scripts/build-images.mjs.gz` — compressed canonical builder
- every current `packed/files*.txt` part

The `scripts/build-images.mjs.gz` file is decompressed by the bootstrap during the Vercel build. The project catalog, renderer, CSS, localized HTML, SEO resources and verification-key file are inside the integrity-checked manifest parts. Upload the owner-confirmed local portrait at `public/images/ahmed-becetti.jpg` as well as all project media; the build recreates the Open Graph and PWA images.

For the Vercel connector, pass fields directly at the top level (not inside an `input` object), use `project: "ahmed-becetti"`, `team_id: "team_YCGVFOkWo0Kktd4rv4UYfwVa"` and `target: "production"`. Do not use `project_id` or `target: "preview"`. Keep an explicit `file` property on every `files[]` item.

Use this project settings JSON string:

```json
{"framework":"brunch","installCommand":"npm install","buildCommand":"npm run pack && npm run build && npm run test:site && npm run test:seo && npm run test:discovery && npm run test:analytics && npm run test:insights && npm run test:inquiry && npm run test:reporting && npm run test:trending && npm run test:tech-updates && npm run test:technology-news && npm run test:indexnow","outputDirectory":"public"}
```

The existing project runs on Node 26.x. Dependencies are pinned in the uploaded lockfile. Avoid retyping the builder or manifest contents: use the generated base64 payload files so the submitted bytes match the workspace.

## Verify a new deployment

1. Wait for the new deployment to reach `READY`; inspect build events for all 13 unpack checks and the page/image generation logs.
2. Confirm `/`, `/ar/`, and `/fr/` return the expected static languages and canonical URLs. Explicit `/ar/` and `/fr/` visits must remain on that language; only the root performs first-visit language selection.
3. Check `/robots.txt`, `/sitemap.xml`, `/site.webmanifest`, `/assets/site.css`, `/assets/fonts/`, the profile image, Open Graph image and generated icons.
4. Test light and dark OS preferences, the three language choices, stored `ab_lang`, project detail disclosures, mobile breakpoints, contact links, direct APK links, and the Vercel security headers.
5. Compare the deployed localized HTML and critical static assets with the built workspace. Re-run external `HEAD` checks if project links or downloads changed.
6. Configure/verify Search Console as described in `SEO-SETUP.md` and submit the sitemap. A valid Google verification token has not yet been supplied.
7. Once production is verified, notify IndexNow of `/`, `/ar/` and `/fr/` using the existing key file. IndexNow is separate from Google Search Console.

Do not regard a `READY` build as an indexing guarantee. Google controls crawling and indexing. The current production deployment remains the prior live version until a new production upload is explicitly authorized and verified.
