# Protocols

Every protocol has three parts: **Ask** (what to collect from Carmen, ideally in one message), **Do** (exact changes) and **Done when** (acceptance checks). Ask in Spanish unless she writes in English. If she doesn't know an answer, use a bracketed placeholder and add it to the "Pending" list you give her at the end.

---

## P0 — First fill

Use `docs/FIRST_FILL.md`, which lists every placeholder currently on the site, grouped so she can answer in a few sittings. Go block by block (Profile → Trajectory → Publications → Projects → Teaching → Links). After each block, apply P1–P5 as needed and run the validator.

---

## P1 — Add a publication

**Ask** (only what you can't get from the DOI or the PDF):
1. The DOI or link, or the PDF/reference. If she gives a DOI, fetch the metadata yourself (title, authors, venue, year, volume, pages) and show it to her to confirm.
2. Type and status (published, in press, under review).
3. Is it open access? Can a PDF be shared on the site? (Default: no PDF.)
4. **In short:** ask her for 2–3 sentences in plain words: what was studied, with whom, and the main takeaway. Offer a draft based on the abstract and ask her to correct it.
5. Topics (suggest 1–4 from `topics.json`) and related projects (if any).
6. Should it be "selected" on the home page? If there are already 4, which one leaves?
7. Optional key figure or diagram: an image file, with what it shows, for the caption and alt text.

**Do**
1. Copy `docs/templates/publication.json` and fill it. `id` = `<year>-<short-slug>` (e.g. `2025-escape-box-plastics`).
2. Write `summary.en` and `summary.es` (both, ≤ 60 words, plain language; see the style guide §2). Keep `title` in the original language.
3. Figure: save it as `assets/img/publications/<id>.webp` or `.png` (≤ 1600 px wide, < 400 KB), with a bilingual alt that describes what the figure shows.
4. If it replaces a placeholder entry, delete the placeholder instead of keeping both.
5. Link projects in `projects`. The project page shows it automatically.

**Done when**
- The validator passes.
- The publication appears on `publications.html`, its filters work, and `publication.html?id=<id>` opens.
- Copy citation produces a correct reference.
- No invented data. Any unknown fields are listed for her.

---

## P2 — Add or update a project / educational resource

**Ask**
1. Name (official), and a one-line description: what is it and what is it for?
2. Format/type (board game, card game, teaching sequence, escape room, kit…) and educational level/audience.
3. Carmen's role, and the people and institutions involved: exact names and how they want to be credited.
4. Status (in development / available / completed) and **availability** (downloadable? on request? not available? any licence or IP registration in progress?).
5. Topics it relates to.
6. Does it deserve a full page now? If yes: how it works (components or phases), learning goals, photos (she must confirm she has permission for any people in them), external links.
7. Illustration: does she have her own artwork? If not, describe the key idea for a motif.

**Do**
1. Copy `docs/templates/project.json` into `content/projects.json`. Choose `id` (kebab-case), `order`, `category` and `tint`.
2. Write all bilingual fields. `summary` ≤ 30 words, `tagline` ≤ 8 words.
3. `page`: fill it if she asked for a full page; otherwise `null`.
4. Photos → `assets/img/projects/<id>/01.webp` etc. (≤ 1600 px, < 400 KB each), with bilingual alt text and captions.
5. Downloadable file → `assets/files/<id>/…` and set `download` (only with her explicit OK).
6. Motif → **P2b**.

**P2b — Draw the motif.** Follow the style guide §6 to the letter. Save it as `assets/img/motifs/<id>.svg`. Preview the card (local server) at 1440 px and 390 px. If she rejects it, iterate. If she has her own illustration, vectorise or simplify that instead.

**Done when**
- The validator passes.
- The card renders with its motif. The filter counts are correct. The project page (if any) opens from the card and from "Next project".
- Credits match exactly what she provided.

---

## P3 — Trajectory and profile ("logbook")

**Ask**: period (years), title (official), institution, and whether it's a main step or a side chapter. Keep side chapters to one line, because she prefers not to detail them much.

**Do**: add or edit an entry in `content/trajectory.json` (current roles first, then most recent to oldest). Use `track: "side"` for secondary chapters and `milestone: true` only for real turning points (at most two). If the change affects the About text (`about.p1` in both i18n files), propose new wording and get her OK.

**Done when**: the validator passes, the logbook reads well in both languages, and nothing is over-detailed.

---

## P4 — Teaching

**Ask**: official course name(s), degree, academic year; workshop titles, venue, date; examples of practice she is happy to show.

**Do**: edit `content/teaching.json`. Keep three columns. Each item ≤ 15 words.

---

## P5 — Links, portrait and profiles

**Ask**: the exact URLs (LinkedIn, ORCID, Google Scholar, ResearchGate, institutional page) and a portrait photo she is happy to publish.

**Do**: update `content/site.json`. Portrait → `assets/img/portrait.webp` (crop to roughly 4:5, ≥ 600 px wide, < 300 KB) with bilingual alt. Test that each link opens the right profile.

---

## P6 — Design changes and new features

1. Read `docs/STYLE_GUIDE.md` fully.
2. Describe the change to her in plain words, and preferably show a screenshot, **before** implementing it.
3. Use existing tokens and components. If something new is unavoidable, add it to `site.css` with a comment, and document it in the style guide in the same commit.
4. New content fields → update `docs/CONTENT_MODEL.md`, the templates and `scripts/validate.mjs`.
5. Test desktop (1440 px), mobile (390 px), calm mode, keyboard navigation and both languages.

---

## P7 — Release checklist (always)

- [ ] `node scripts/validate.mjs` ends with ✅.
- [ ] Previewed locally (`python3 -m http.server 8000`) in EN and ES; no console errors.
- [ ] No invented facts. Any new placeholders are listed for her in a "Pending" note.
- [ ] Commit message follows `AGENTS.md` §5.
- [ ] After pushing, confirm the live site updated (about 1 minute) and send her the link to the changed page.
