# Personal Portfolio — Software Engineer

A **brutalist, single-screen** portfolio (no page scroll). Every section is
visible at once in a **bento grid**; click any section to focus it and the
others blur. Paper + black gridlines + electric-blue palette, heavy
**Archivo Black × Space Mono** typography, and a subtle flow-field particle
accent in the Home block.

Built with **vanilla HTML, CSS, and JavaScript**. No build step, no dependencies.

## How it works

- Five blocks fill one screen: **Home · About · Work · Stack · Contact** — all
  content visible on load.
- **Click a block** to focus it (the rest blur + desaturate). **Click it again**
  (or press **Esc**) to release. The Home buttons jump to a block (`data-goto`).
- On narrow screens the grid stacks vertically and the page scrolls.

> Design direction follows the `frontend-design` skill in `.agents/`: a committed
> aesthetic with strong typographic craft, deliberately avoiding generic
> glass-card / purple-gradient defaults.

## Run it

- **Double-click** `index.html`, **or** serve it locally:
  ```bash
  python -m http.server 8000   # → http://localhost:8000
  # or: npx serve .
  ```
The only external resource is a Google Fonts link; offline it falls back to
serif/mono/system fonts and everything still works.

## Structure

```
portfolio/
├── index.html        # Content & structure
├── css/styles.css    # Design system (tokens in :root), responsive, a11y
├── js/flowfield.js   # Flow-field particle background
└── js/main.js        # Header, menu, reveal, counters, contact form
```

## Add your images

Each image slot is a `.ph` placeholder div. Replace it with an `<img>` — it
inherits the rounded frame automatically:

```html
<!-- before -->
<div class="ph" data-ratio="portrait"><span class="ph-label">Your portrait</span></div>
<!-- after -->
<img src="assets/portrait.jpg" alt="Your Name" />
```

Slots: hero **portrait** (`assets/portrait.jpg`), about **workspace** photo, and
one **project image** per card. Drop files in `assets/`.

## Make it yours — look for `EDIT:` comments

| What | Where |
|------|-------|
| Name | `index.html` → `.hero-title`, `.brand`, footer |
| Tagline / statement | `index.html` → `.hero-lede`, `.statement` |
| Bio & stats | `index.html` → `#about` (`.stats` uses `data-count`) |
| Projects | `index.html` → `.projects` (one `<article>` each) |
| Stack groups | `index.html` → `.stack-grid` |
| Links (GitHub, LinkedIn, X) | `index.html` → `.contact-socials` |
| Contact email | `js/main.js` → `CONTACT_EMAIL` |

### Change the accent color

It's one line — `--accent` in `:root` at the top of `css/styles.css` (and keep
`CONFIG.accent` in `js/flowfield.js` in sync). Try `#ff5b3a` (coral),
`#7c7bff` (violet), or `#46e5b7` (mint) for a different mood.

### Re-theme

Every color, font, and metric is a CSS variable in `:root` at the top of
`css/styles.css`. Change `--accent`, `--ink`, `--paper`, or the font stacks to
restyle the whole site. The particle colors live in `CONFIG` in
`js/flowfield.js` (keep `ink` in sync with `--ink`).

### Tune the particles

`js/flowfield.js` → `CONFIG`: `density`, `speed`, `fieldScale` (flow frequency),
`evolve` (morph rate), `fade` (trail length), and the `mouse*` swirl settings.

## Craft & accessibility

- Committed visual direction with a single accent used sparingly.
- Real interaction states: hover, focus-visible (accent outline), active nav.
- Editorial project **index** (not a generic card grid) with hover-reveal.
- Respects `prefers-reduced-motion` (particles + animations disabled).
- Semantic landmarks, skip link, labelled form, keyboard-navigable.
- Particle canvas pauses when the tab is hidden; DPR-aware and count-capped.

## Deploy

Static — works on GitHub Pages, Netlify, Vercel, Cloudflare Pages, or any host.
Upload the folder as-is.
