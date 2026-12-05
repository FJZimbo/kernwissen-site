# Kernwissen landing page – instructions for Claude Code

Read this file first. Follow it in every change.

## What this project is

A static landing page for **Kernwissen**, a concept by a Master's student team at TU München (Startup Launchpad course). Kernwissen helps owner-managed small businesses (fewer than 50 employees) find out which critical know-how depends on single key people and gives them a plan to secure it: an interactive workshop, a prioritised transfer plan, and optional follow-up tools.

The page has two jobs:
1. Test whether **organisations (IHKs, associations, consultancies) give positive feedback and refer owner-managers** (Assumption 3).
2. Later carry the offer, packages and price for the other assumptions.

Two audiences: owner-managers (often on a phone) and organisation staff (often on a desktop).

## Language and tone

- All visible page copy is **German, formal "Sie"**. Respectful, plain, no jargon, no hype.
- Repo files, comments and commit messages are in English.
- Never invent numbers, testimonials, client logos, partners, awards or press. If proof is missing, leave it out or write a clearly marked `TODO` comment.
- We are students testing a concept. The page says so honestly. Do not present Kernwissen as an established company.
- Add-ons (Know-how-Landkarte, How-to-Bibliothek, 90-Tage-Transferfahrplan) are "in development". Do not describe them as finished products.
- No prices on the page until the team has decided them.

## Design system ("Clear Blue")

All values live in `public/css/tokens.css`. Use the CSS variables, never hard-coded hex values in new code.

| Token | Value | Use |
|---|---|---|
| `--navy` | #1F4E79 | hero, headings in cards, links |
| `--paper` | #F7F9FB | page background |
| `--ink` | #1B2733 | body text |
| `--amber` | #E8A33D | buttons and highlights only, **never as text colour** |
| `--tint` | #E3ECF4 | soft section background, tags |

- Fonts: Manrope 700 for headings, Public Sans 400/600 for text. Self-hosted in `public/fonts/`. **Do not add Google Fonts or any other external request.**
- Logo: ring with an amber core (see the inline SVG in `index.html` and `favicon.svg`). Do not redraw or recolour it.
- The living reference is `public/style.html`. When you add a new component, add it there too.
- Mobile first. Touch targets at least 44 px. Text contrast at least 4.5:1. Real `<button>` and `<a>` elements, labelled form fields, visible focus.

## Technical rules

- Plain HTML, CSS and a little JavaScript. **No framework, no build step, no package manager.** The deployable site is the `public/` folder.
- No cookies, no analytics, no third-party scripts, no external requests. If the team later wants analytics, it must be a team decision and the Datenschutz page must be updated.
- Keep `<meta name="robots" content="noindex">` until the team decides to launch.
- Form: posts to the endpoint in the `action` attribute of `#kontakt-form`. Placeholders containing `HIER_EINTRAGEN` mean "not connected yet". Do not remove that safety check in `public/js/site.js`.
- Referral tracking: `?ref=<code>` in the URL pre-fills the form field `#ref`. Codes are lower-case letters, digits, `-` and `_`.
- Impressum and Datenschutz are **drafts with placeholders**. Do not fill in personal data yourself and do not remove the "ENTWURF" notes. They are not legal advice.

## Preview locally

```
cd public
python3 -m http.server 8000
```
then open http://localhost:8000

## How to make changes (team workflow)

1. Never commit to `main`. Create a branch named `yourname/topic`, e.g. `felix/hero-text`.
2. Keep each change small and about one topic.
3. Open a pull request. Cloudflare posts a preview link; check it on desktop and phone width.
4. Another team member approves and merges. `main` is the live site.
5. Changes to `tokens.css` affect everything: ask for review from the whole team.

## Check before you finish a change

- Page still works at 390 px width without horizontal scrolling.
- No new external requests (check the network tab).
- German copy uses "Sie" and has no spelling errors.
- No invented claims.
