# Updating the project portfolio

The application catalog is maintained in one file: `data/projects.json`. The static build renders the same catalog into the English, Arabic and French pages and creates the matching `SoftwareApplication` JSON-LD entries. No runtime framework, database or client-side project API is required.

## Add or update a project

1. Add one object to `projects` with a unique lowercase `slug`, `name`, `initials` and an existing or new CSS `accent` class.
2. Supply translated `category`, `description`, `purpose`, `features`, `platforms` and `status` values for `en`, `ar` and `fr`. Keep only capabilities supported by the project’s documentation; write `Not specified` in the localized status or leave stack/platform arrays empty when the information is unknown.
3. Add only verified public links. Supported link kinds are `website`, `mirror`, `store`, `download`, `source`, `release` and `listing`; URLs must use HTTPS. Do not point a project card at a similarly named repository unless the match is confirmed.
4. Add a `schemaOperatingSystem` only when the platform is known. Set `version` only when a release version is confirmed.
5. Store project media under `public/assets/projects/`. Each project needs a local `icon` and a visible `cover` object with a local `src`, localized `alt` text and optional `fit` (`cover` or `contain`). Add genuine product screens or supplied project artwork to `screenshots` with localized captions and alt text; label artwork as artwork rather than as a device screenshot. Add only videos actually supplied or publicly verified, and test playback before relying on remote streaming.
6. Optimize each WebP asset to remain below the Vercel inline-file limit, then run `npm run pack`, `npm run build` and `npm run test:site`.

The renderer creates an image-led card for every project, keeps project screenshots in the expandable details section, and only renders video players for entries present in the project data. Social/contact links are icon-only and localized contact text stays separate from raw URLs.

## Build flow

`npm run pack` regenerates integrity-checked `packed/files*.txt` manifests from localized pages, static assets and the project data/renderer. Optimized project-media files are uploaded separately as individual inline files, not embedded in the manifest. `npm run build` unpacks and verifies those inputs and local media, renders all three localized pages, copies local fonts, and generates the social/share and install icons. Always run `pack` before `build` after editing content: the build starts by unpacking the manifests.

## Business and acquisition status

`data/acquisitions.json` is separate from the application catalog and any application database. A project not in this file is shown as **acquisition status not specified**, not assumed to be for sale or not for sale. To update it, use a confirmed project slug and set `status` to `available`, `not_for_sale`, or `unknown`. For `available`, provide accurate `assetDetails` in all three languages and, when available, a verified public `listing` link in the project catalog. A direct owner confirmation can also establish availability without a public listing. An optional HTTPS `repository` may be included when its connection to the project has been confirmed. Describe ownership, included assets and transfer terms only as confirmed; discuss final terms with the owner. Run the pack, build and test commands above after changes.
