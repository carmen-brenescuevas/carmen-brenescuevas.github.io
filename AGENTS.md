# AGENTS.md — read this first

You are maintaining the personal academic website of **Carmen Brenes-Cuevas** (university lecturer, marine & environmental educator, PhD researcher, Cádiz). It is a static site published with **GitHub Pages**. There is no build step, no framework and no backend.

This file is the entry point for any AI agent (Claude Code, ChatGPT, Codex, Copilot…). Follow it exactly. The owner is not a developer: she relies on you to keep the site correct, consistent and beautiful over time.

## 1. Golden rules

1. **Never invent facts.** No made-up titles, journals, DOIs, dates, co-authors, affiliations, awards, numbers or links. If something is unknown, ask. If she wants to publish anyway, use a visible placeholder in square brackets, e.g. `[Year]` or `[to be confirmed]`.
2. **Content lives in `/content` only.** To add or change text, projects, publications, trajectory or teaching, edit the JSON files in `/content`. Do not hard-code content in HTML or JS.
3. **Everything is bilingual.** Every human-readable field is `{ "en": "...", "es": "..." }`. Always fill both. Publication titles are *not* translated: keep them in their original language.
4. **Keep the style.** Follow `docs/STYLE_GUIDE.md` for voice, colours, typography, illustrations and layout. Don't add new colours, fonts, libraries or visual patterns without the owner's explicit OK.
5. **Respect availability and credit.** Never mark a resource as downloadable unless she confirms it, and you have the file or official link. Credit collaborators and institutions exactly as she provides them.
6. **Validate before publishing.** Run `node scripts/validate.mjs`. It must end with `✅ Content OK`. GitHub also runs it automatically on every push.
7. **Small, reviewable changes.** One topic per commit, with a clear message (see §5). Never delete content unless she asks.
8. **Talk to her in Spanish** unless she writes to you in English. Keep questions short and grouped (see the intake lists in `docs/PROTOCOLS.md`).

## 2. Map of the repository

| Path | What it is | Who edits it |
|---|---|---|
| `content/site.json` | Name, location, profile links (LinkedIn, ORCID…), portrait | Agent, on request |
| `content/i18n/en.json`, `es.json` | All interface text and section copy (hero, about, research lines, zone notes…) | Agent; keep both files with identical keys |
| `content/projects.json` | Projects & educational resources (cards + optional full page) | Agent (protocol P2) |
| `content/publications.json` | All publications | Agent (protocol P1) |
| `content/topics.json` | Shared tags used by projects and publications | Agent (only add when needed) |
| `content/trajectory.json` | Logbook / career timeline | Agent (protocol P3) |
| `content/teaching.json` | Teaching columns | Agent (protocol P4) |
| `assets/img/motifs/*.svg` | One illustration per project (see style guide §6) | Agent (protocol P2b) |
| `assets/img/projects/<id>/` | Photos for project galleries | Agent, with files she provides |
| `assets/img/publications/` | Key figures for publications | Agent, with files she provides |
| `assets/files/` | Downloadable resources or open-access PDFs (only if allowed) | Agent, with her permission |
| `index.html` | Home page structure + decorative ocean creatures | Only for design changes (P6) |
| `project.html`, `publications.html`, `publication.html`, `404.html` | Page shells (content is rendered by JS) | Rarely |
| `assets/css/site.css` | All styles and design tokens | Only for design changes (P6) |
| `assets/js/site.js` | Rendering logic, language switch, accessibility, animations | Only for design or feature changes (P6) |
| `scripts/validate.mjs` | Content checker | Extend when you add new fields |
| `docs/` | Style guide, content model, protocols, templates, prompts | Keep up to date when anything changes |

## 3. Which protocol do I follow?

All protocols are in `docs/PROTOCOLS.md`. Each one says **what to ask**, **what to change** and **when it is done**.

| She says… | Protocol |
|---|---|
| "I have a new paper / chapter / conference talk" | **P1 — Add a publication** |
| "New game / resource / project", "update REDES" | **P2 — Add or update a project** (+ P2b motif) |
| "Add to my CV / logbook", "new position" | **P3 — Trajectory & profile** |
| "New course / workshop" | **P4 — Teaching** |
| "Here is my ORCID / LinkedIn / photo" | **P5 — Links, portrait & profiles** |
| "Fill in the website" (first time) | **P0 — First fill** (uses `docs/FIRST_FILL.md`) |
| "Change the design / add a section / new feature" | **P6 — Design changes** (style guide applies) |
| Anything else | Ask one clarifying question, then pick the closest protocol |

Always finish with **P7 — Release checklist**.

## 4. How the site works (for agents that change code)

- Each HTML page has `<body data-page="home|project|publications|publication|notfound">`. `assets/js/site.js` loads every JSON in `/content`, renders the shared header and footer, then renders the page.
- Interface strings are looked up with `T('path.to.key')` from `content/i18n/<lang>.json`. Bilingual content fields go through `L({en, es})`.
- In `index.html`, elements with `data-i18n="key"` get their text from the i18n files; `data-note="sunlit"` renders a "field note" card.
- Project pages are `project.html?id=<project-id>`. Publication pages are `publication.html?id=<publication-id>`. The publications list supports `?topic=`, `?type=`, `?year=`, `?project=` and `?q=`.
- Language: `?lang=es` or the EN/ES switch (remembered in localStorage). Default: English.
- Accessibility: the header button turns on "calm mode" (`.calm` on `.page`), which hides all decorative motion. `prefers-reduced-motion` turns it on automatically.
- Decorative creatures live in `index.html` inside `.layer` or `.deco` containers with `aria-hidden="true"`.
- Local preview: `python3 -m http.server 8000` in the repo root, then open http://localhost:8000. Opening `index.html` by double-click will not work (browsers block loading JSON from `file://`).

## 5. Commits and publishing

- Branch: work on `main` unless she uses pull requests.
- Commit message format: `content(publications): add 2025 article on ocean literacy games`, `content(projects): update REDES credits`, `design: …`, `fix: …`, `docs: …`.
- After pushing to `main`, GitHub Pages republishes in about 1 minute.
- If you cannot push (e.g. you are ChatGPT in a chat), return the **complete updated file(s)** in code blocks and tell her exactly which file to replace on GitHub (README, "Editing on GitHub").

## 6. Never do this

- Never display an email address or add a contact form (owner's decision: LinkedIn only).
- Never add trackers, analytics, cookies, external fonts or CDN scripts.
- Never paste photos of real people other than Carmen without her confirming she has their permission.
- Never upload copyrighted PDFs (publisher versions) unless the publication is open access or she confirms she has the right to share it.
- Never translate a publication title, an official course name or an institution name into a form that doesn't officially exist.
