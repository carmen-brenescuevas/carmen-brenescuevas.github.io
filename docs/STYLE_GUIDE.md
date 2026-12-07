# Style guide — "From shoreline to abyss"

This guide keeps the site coherent as it grows. Any agent adding content or changing design must follow it.

## 1. Concept

The page is a dive. Each section is a depth zone and gets darker as you scroll:

| Section | Zone | Depth label (EN / ES) | Background token |
|---|---|---|---|
| Home / hero | Shoreline | 0 m · Shoreline / Orilla | `--z0` #F3EBDD |
| About | Shallows | −10 m · Shallows / Aguas someras | `--z1` #DCEBE6 |
| Research | Sunlit zone | −50 m · Sunlit zone / Zona fótica | `--z2` #2A6A78 |
| Projects | Twilight zone | −200 m · Twilight zone / Zona crepuscular | `--z3` #12404F |
| Teaching | Midnight zone | −1000 m · Midnight zone / Zona de medianoche | `--z4` #0C3040 |
| Contact | Abyss | −4000 m · Abyss / Zona abisal | `--z5` #071A24 |

Inner pages (project, publications, publication) use the shallows colour for their header and sand for the body.

The overall feel is **academic credibility with a creative, ocean-connected personality**. It is not a children's site.

## 2. Voice and tone

- **First person, warm and precise.** "I design…", "Diseño…". Short sentences. No hype ("revolutionary", "unique").
- **Plain language first, then detail.** Each publication gets an "In short" summary that a teacher could understand in 20 seconds. Write it in 2–3 sentences: what was studied, with whom/where, and the main takeaway.
- **Honest status.** Say "in development", "details to confirm", "not available for download" when that's the case.
- **Spanish:** natural Spanish from Spain (tú, not usted, in calls to action; "alumnado", "profesorado" for inclusive forms). **English:** British spelling ("modelling", "centre", "programme").
- **Placeholders** always go in square brackets: `[Year]`, `[to be confirmed]` / `[por confirmar]`.
- **Lengths:** project summary ≤ 30 words; tagline ≤ 8 words; publication "In short" ≤ 60 words; trajectory detail ≤ 25 words.

## 3. Colour

Use only the tokens in `assets/css/site.css` (`:root`). Key rules:

- Light backgrounds: text `--ink` #0E2A36; small accent text `--coral-text` #8A3A22; large accent text `--coral-strong` #B2462A.
- Dark backgrounds: text `--on-dark` #F3F7F4; labels `--seafoam` #9ED8CB; accent `--coral-soft` #F6A487.
- Coral `--coral` #E2704F is for decoration and focus rings, not small text.
- Status badges: amber for "in development", grey for "to confirm", green for "available/completed".
- Project card tints (the illustration background) are pale: #DCEBE6, #F2D3BF, #CFDCEB, #D7EDE9, #E6E1EE. For a new project, reuse one or pick a similarly pale tint. Keep contrast with the #0E4F5E motif ink.
- Contrast must stay at least 4.5:1 for body text and 3:1 for large text.

## 4. Typography

- **Fraunces** (serif) for display: name, section titles, card titles. It is often italic for emphasis.
- **Instrument Sans** for body text and buttons.
- **JetBrains Mono** in uppercase with letter-spacing for labels, depth markers and metadata ("FIELD NOTE", "TYPE", years).
- The fonts are self-hosted in `assets/fonts`. Never load fonts from Google or another CDN.

## 5. Components (reuse them; don't invent new ones)

| Component | Class | Use |
|---|---|---|
| Depth label | `.depth-label` | First line of each zone |
| Field note | `.field-note` (`data-note="…"`) | One short ocean fact per zone |
| Primary / ghost / coral button | `.btn .btn-primary`, `.btn-ghost`, `.btn-coral` | One primary action per block |
| Filter chip | `.chip` with `aria-pressed` | Project filters |
| Tag | `.tag`, `.tag--project` | Topics and linked projects |
| Status badge | `.badge .badge--<status>` | Project status |
| Project card | rendered from `projects.json` | Never hand-write cards |
| Publication card | rendered from `publications.json` | Never hand-write cards |
| Hero portrait | `.hero-portrait` | Photo in an arched frame, with an optional caption below. It follows the name on mobile. |
| LinkedIn icon | `.btn.btn-ghost.hero-linkedin` | Home hero only, with a 44 px touch target and a translated accessible label. |
| Mobile menu | `.menu-btn`, `.mobile-nav` | Filled button with a visible Menu or Menú label. Escape closes the menu and returns focus to the button. |
| Site review notice | `.site-notice` | Amber strip above navigation, with a left-aligned exclamation mark. It stays at the top as the reader scrolls. |
| Network link | `#networks a.dashed-pill` | Bilingual link with a 44 px touch target |
| Logbook item | rendered from `trajectory.json` | `track: "side"` for secondary chapters |

## 6. Project illustrations ("motifs")

Each project has one SVG in `assets/img/motifs/<project-id>.svg`. The motif is a simple, flat, geometric symbol of the resource, not a picture of the real product.

**Rules for drawing a new motif:**

1. `viewBox="0 0 200 150"` (or 220×150 for wide shapes), with `xmlns` and `aria-hidden="true"`. No width/height attributes, no `<style>`, no scripts, no external images, no text.
2. Maximum 3 colours: ink `#0E4F5E` (main shapes), coral `#E2704F` (one accent element), and either `#FBF7EF` (paper) or the card tint for knock-outs.
3. Flat shapes with simple strokes (2–3.5 px) and rounded joins. No gradients, no shadows, no outlines around everything.
4. Leave about 20 px of breathing room on each side. The composition should read clearly at 150 px wide.
5. **One gentle motion**, using the shared classes. Put `class="m-move"` (sway), `class="m-float"` (bob) or `class="m-pulse"` (pulse) on one or two elements, usually the coral accent. Never more.
6. The motif should refer to the game mechanic or theme: a block tower for REDES, a sea basin with ports for Mediterra, overlapping cards for a matching game, shelves and jars for "despensa".
7. If Carmen provides her own illustration, prefer it. Simplify or vectorise it to these rules, or use it as a photo in the project gallery.
8. No motif yet? Leave `"motif"` empty and the generic wave motif appears automatically.

Copy `assets/img/motifs/redes.svg` as a starting example.

## 7. Ocean creatures (home page only)

- The creatures are decorative: gulls, dolphin, sardines, Posidonia, turtle, orca, jellyfish, humpback whale, lanternfish, anglerfish, marine snow and a dumbo octopus.
- Every creature must belong to its zone, scientifically. Example: no anglerfish in the shallows, no seagrass below about 40 m.
- Keep them translucent or behind content (`.layer` has `z-index:-1`), and never over important text for long.
- All creature containers carry `aria-hidden="true"` and the `.layer` or `.deco` class, so calm mode hides them.
- Before adding a new creature, ask the owner. Draw it to the same standard: a recognisable silhouette, correct anatomy, 2–4 tones, and animation only on parts that really move (tail, fins, bell).

## 8. Motion and accessibility

- Motion supports the dive metaphor. It is subtle, slow and never blocks scrolling. Scroll-jacking and forced section snapping were tried and rejected.
- Calm mode and `prefers-reduced-motion` must disable every decorative animation. Test this after any design change.
- Every interactive element is a real `<a>` or `<button>`, keyboard reachable, with a visible focus ring. Touch targets are at least 44 px.
- Images need meaningful `alt` text in both languages. Decorative SVGs get `aria-hidden="true"`.
- The interface works at 360 px wide with no horizontal scroll.

## 9. Don'ts

- No emoji in the interface. No stock photos. No gradient-wash backgrounds except the existing light veils. No card styles with a coloured left border.
- No new section without the owner's approval. Ask before adding material.
- No more than 4 "selected" publications on the home page. The full list lives on the publications page.
