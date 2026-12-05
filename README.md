# Kernwissen landing page

Static landing page (German copy) for Kernwissen. The deployable site is the `public/` folder. No build step.

```
public/
  index.html        the landing page (page copy is plain German text in this file)
  style.html        shared style guide (colours, type, components)
  impressum.html    DRAFT, placeholders to fill
  datenschutz.html  DRAFT, placeholders to fill
  css/tokens.css    colours and fonts: the single source of truth
  css/site.css      layout and components
  js/site.js        referral code, copy-to-clipboard, form sending
  fonts/            Manrope and Public Sans (SIL Open Font License)
CLAUDE.md           rules for Claude Code (brand, tone, technical limits)
```

---

## Setup, step by step

### Part A: GitHub (in the browser)

1. Create a free account at github.com (one team member is enough to start).
2. Click **New repository**. Name: `kernwissen-site`. Visibility: **Private** is fine; Cloudflare can read private repos once you authorise it.
3. On the empty repository page choose **uploading an existing file**. Unzip the project folder on your computer and drag its **contents** (`public` folder, `README.md`, `CLAUDE.md`, `.gitignore`) into the browser. Write a commit message such as "First version" and commit to `main`.
4. **Settings > Collaborators**: invite your teammates by their GitHub username or email.

### Part B: Cloudflare (in the browser)

1. Log in to dash.cloudflare.com and open **Workers & Pages**.
2. Create a new project and choose to **connect to Git** (Pages). Authorise GitHub and pick `kernwissen-site`.
3. Build settings:
   - Framework preset: **None**
   - Build command: leave **empty**
   - Build output directory: **`public`**
4. Save and deploy. After a minute you get an address ending in `.pages.dev`. Open it: that is your live site.

If your dashboard only offers a Workers project: choose **Import a repository** and add a file `wrangler.jsonc` to the repo root with this content, then deploy:

```json
{
  "name": "kernwissen-site",
  "compatibility_date": "2025-06-05",
  "assets": { "directory": "./public" }
}
```

> **>>> SWITCH TO CLAUDE CODE HERE.** The site is live with placeholders. From now on, changes go through Claude Code or GitHub pull requests (see below).

### Part C: First tasks (do these with Claude Code)

Open the repo in Claude Code (it reads `CLAUDE.md` automatically) and give it, one at a time:

1. "Read CLAUDE.md and public/style.html. Then run the site locally and check it at 390 px and 1280 px width."
2. "Connect the contact form: I created a form at [service] and its address is [URL]. Put it in the form's `action` and check that a test submission works."
3. "Replace the feedback link placeholder in index.html with [URL of the 3-question form]."
4. "Replace KONTAKT_EMAIL_HIER_EINTRAGEN in index.html (href and link text) with [team e-mail address]."
5. "Fill the Impressum and Datenschutz placeholders with these details: [details]. Keep the ENTWURF notes until we have had them checked."

### Part D: Everyday workflow for the team

**Small text changes (no setup):** open the file on github.com, click the pencil icon, edit, and at the save step choose **Create a new branch and start a pull request**.

**Bigger changes (Claude Code):** create a branch (`yourname/topic`), ask Claude Code for the change, then push and open a pull request.

In both cases: check the **preview link** Cloudflare adds to the pull request, then a second person approves and merges. Merged changes to `main` go live automatically.

---

## Before you give the link to organisations (checklist)

- [ ] Contact form connected and a test submission arrives
- [ ] Feedback link set (the button stays hidden until you do)
- [ ] Contact e-mail set (the "Lieber per E-Mail?" line stays hidden until you do)
- [ ] Impressum and Datenschutz filled in and checked
- [ ] Domain decided (check trademark and .de domain first); until then the `.pages.dev` address works
- [ ] Team names and photos added (with each person's consent), and check whether TU München may be named publicly
- [ ] `noindex` removed only when the team decides to be findable by search engines
- [ ] A separate link per organisation, for example `https://YOUR-ADDRESS/?ref=ihk-muenchen`. The code is sent in the hidden form field `ref`; the visitor sees a short note that it is sent along. Organisations that send their assessment through the form arrive with `absender=organisation`, so you can count them separately.

## Notes

- Fonts are self-hosted, so visitors' browsers make no request to Google. Licences: SIL Open Font License 1.1 (Manrope, Public Sans).
- The page uses no cookies and no tracking. If you add analytics later, update the Datenschutz page.
- The Impressum and Datenschutz files are templates, not legal advice.
