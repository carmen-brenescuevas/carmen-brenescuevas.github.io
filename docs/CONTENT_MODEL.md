# Content model

All content is JSON in `/content`. Bilingual text is always `{ "en": "…", "es": "…" }`, shown as **bi** below. Ids are `lowercase-kebab-case` and never change once published, because URLs use them.

Run `node scripts/validate.mjs` after any edit.

---

## `site.json`

Set `workInProgress` to `false` after the site review to remove the notice from all pages. The bilingual notice text lives under `siteNotice` in `content/i18n/`.

| Field | Type | Notes |
|---|---|---|
| `name`, `shortName` | string | `shortName` is used in the header on small phones |
| `defaultLang` | `"en"` \| `"es"` | Language on first visit |
| `copyrightYear` | number | Footer |
| `location` | bi | "Based in Cádiz, Spain" |
| `institution` | bi | Full institutional affiliation |
| `links.linkedin` | URL or `""` | Main contact. Empty → placeholder note shown |
| `links.orcid`, `links.googleScholar`, `links.researchGate`, `links.institutionalPage` | URL or `""` | Empty → "[to be confirmed]" pill |
| `networks` | `{ label: bi, url: HTTPS URL }[]` | Links in Networks & collaborations |
| `portrait.src` | path or `""` | e.g. `assets/img/portrait.jpg` (square-ish, ≥ 600 px, < 300 KB) |
| `portrait.alt` | bi | |
| `portrait.caption`, `portrait.note` | optional bi | Caption and a short note beneath the photo |

## `i18n/en.json` and `i18n/es.json`

These hold interface strings and section copy, in nested keys. **Both files must have exactly the same keys** (the validator checks this). Notable keys:

- `hero.*`: tagline, intro, support, CTAs
- `about.p1`, `about.p2`: about paragraphs
- `research.lines[]`: the four research lines `{title, text, topic}`. `topic` links to the filtered publications page
- `zones.*`: the field notes (ocean facts) for each zone
- `depth.0`…`depth.5`: depth labels

## `topics.json`

`[{ "id": "ocean-literacy", "label": bi }]`. These are shared tags for projects and publications. Add a topic only when a new theme appears at least twice. Reuse existing ones whenever possible.

## `projects.json` (array, ordered by `order`)

| Field | Type | Notes |
|---|---|---|
| `id` | string | URL: `project.html?id=<id>` |
| `name` | string | Official name, not translated |
| `order` | number | Position in grids |
| `featured` | boolean | The first 3 featured appear in the hero fan |
| `category` | `tabletop` \| `cards` \| `other` \| `research` | Drives the filter chips |
| `status` | `in-development` \| `available` \| `completed` \| `to-confirm` | Badge |
| `availability` | `not-downloadable` \| `downloadable` \| `listed-online` \| `on-request` \| `to-confirm` | May be omitted for a research project without a distributable resource. Use `listed-online` with `page.resourceLink`. |
| `download` | path/URL | Only when `availability` = `downloadable` (files go in `assets/files/`) |
| `motif` | path | `assets/img/motifs/<id>.svg` (style guide §6) |
| `tint` | hex | Pale background behind the motif |
| `topics` | ids[] | From `topics.json` |
| `subtitle`, `type`, `tagline`, `summary`, `audience`, `role`, `team` | bi | `role` = Carmen's role. `team` = people/institutions, exactly as she provides them |
| `page` | object or `null` | `null` → card only ("Details coming soon"). Object → full project page |

`page` object:

| Field | Type |
|---|---|
| `lede` | bi: one evocative question or sentence |
| `whatItIs` | bi: 2–4 sentences |
| `pieces` | `[{ title: bi, text: bi }]`: components, phases or activities (2–4) |
| `purpose` | bi: learning goals, curriculum links, how it is used |
| `gallery` | `[{ src, alt: bi, caption: bi, source? }]`. Save images in `assets/img/projects/<id>/`. For reused figures, set `source` to `{ label: bi, url, license, licenseUrl }` and describe any crop in the credit. |
| `photosPending` | Optional boolean. Shows a short notice while the gallery is empty. |
| `resourceLink` | Optional `{ label: bi, url }`. Main link to an external catalogue entry. |
| `credits` | `[{ role: bi, who: string }]` |
| `links` | `[{ label: bi, url }]`: external pages, press, institutional news |

Related publications appear automatically on the project page when a publication lists the project id in its `projects` field.

## `publications.json` (array, any order; sorted by year automatically)

| Field | Type | Notes |
|---|---|---|
| `id` | string | Short and stable, e.g. `2025-escape-box-plastics` |
| `selected` | boolean | Shown on the home page (max 4) |
| `placeholder` | boolean | `true` while the entry is not yet confirmed. Remove once real |
| `year` | number or `null` | |
| `type` | `journal-article` \| `book-chapter` \| `book` \| `conference` \| `report` \| `thesis` \| `outreach` \| `preprint` | |
| `status` | `published` \| `presented` \| `in-press` \| `under-review` \| `to-confirm` | |
| `title` | string | Original language, exactly as published |
| `authors` | string[] | In publication order, written as published (e.g. "Brenes-Cuevas, C.") or full names, but consistent across entries. Anything containing "Brenes" is highlighted |
| `venue` | string | Journal, book (with editors/publisher), or conference |
| `volume`, `issue`, `pages` | string | Optional |
| `doi` | string | Only the DOI: `10.3390/xxxx`. No URL |
| `url` | URL | If there is no DOI |
| `pdf` | path/URL | Only if open access or she has permission. Files go in `assets/files/` |
| `poster` | HTTPS URL | Optional link to a conference poster hosted by the event |
| `openAccess` | boolean or `null` | |
| `language` | `en` \| `es` \| … | Language of the publication |
| `topics` | ids[] | 1–4 from `topics.json` |
| `projects` | ids[] | Related projects (cross-links both ways) |
| `summary` | bi | "In short" plain-language summary (≤ 60 words) |
| `figure` | `{ src, alt: bi, caption: bi }` or `null` | Optional key figure/diagram in `assets/img/publications/` |

## `trajectory.json` (array, current roles first, then most recent to oldest)

| Field | Type | Notes |
|---|---|---|
| `id` | string | |
| `track` | `main` \| `side` | `side` = secondary chapters (industry, other jobs), shown smaller and indented |
| `kind` | `education` \| `work` \| `research` \| `teaching` | |
| `milestone` | boolean | Highlights a turning point (only one or two in total) |
| `period` | string | "2016–2018", "2021–" |
| `title`, `detail` | bi | Keep `detail` ≤ 25 words |
| `confirmed` | boolean | Set `true` once she has checked the entry |
| `url` | optional HTTPS URL | Public reference for an entry in the logbook |

## `teaching.json`

`[{ id, title: bi, items: [{ en, es, url? }, …] }]`: three columns (courses, workshops, practice). An optional HTTPS URL links to an event or activity source. Course names must match the official ones.
